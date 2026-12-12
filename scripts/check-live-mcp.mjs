#!/usr/bin/env node
/**
 * Reads the DEPLOYED tool registry of https://olachill.com/mcp (what Claude actually sees) and checks
 * the booking-credential policy against it. Read-only: it never submits a quote and sends only
 * obviously fake fixture values to tools that must refuse them.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { PUBLIC_TOOLS, RETIRED_LOOKUP_TOOLS, CREDENTIAL_PARAM, IDENTITY_PARAM, OFFICIAL_HOSTS, MCP_URL } from "./policy.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let fails = 0, seq = 0;
const ok = (cond, msg) => { console.log(`${cond ? "✓" : "✗"} ${msg}`); if (!cond) fails++; };

async function rpc(method, params) {
  const id = ++seq;
  const res = await fetch(MCP_URL, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id, method, ...(params ? { params } : {}) }),
    redirect: "error", signal: AbortSignal.timeout(20000),
  });
  assert.ok(res.ok, `${method}: HTTP ${res.status}`);
  const raw = await res.text();
  const msg = res.headers.get("content-type")?.includes("text/event-stream")
    ? raw.split(/\r?\n/).filter((l) => l.startsWith("data:")).map((l) => JSON.parse(l.slice(5).trim())).find((m) => m.id === id)
    : JSON.parse(raw);
  assert.equal(msg?.id, id, `${method}: response id`);
  return msg;
}

const init = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "olachill-plugin-check", version: "1.0.0" } });
ok(!!init.result?.serverInfo, `initialize: ${init.result?.serverInfo?.name} ${init.result?.serverInfo?.version}`);
ok(!/get_booking_status|reference and|booking reference/i.test(init.result?.instructions ?? "") || /never request or pass booking credentials/i.test(init.result?.instructions ?? ""),
  "server instructions do not ask for booking credentials");
const tools = (await rpc("tools/list")).result?.tools ?? [];
const byName = new Map(tools.map((t) => [t.name, t]));
console.log(`  deployed tools (${tools.length}): ${tools.map((t) => t.name).join(", ")}`);

// 1. Nothing in the anonymous registry takes values that unlock a person's record.
for (const t of tools) {
  const props = Object.keys(t.inputSchema?.properties ?? {});
  const cred = props.filter((p) => CREDENTIAL_PARAM.test(p));
  ok(cred.length === 0, `${t.name}: no credential-like parameters${cred.length ? ` (${cred.join(", ")})` : ""}`);
  if (t.annotations?.readOnlyHint) {
    const ident = props.filter((p) => IDENTITY_PARAM.test(p));
    ok(ident.length === 0, `${t.name}: read-only tool takes no email/phone/name${ident.length ? ` (${ident.join(", ")})` : ""}`);
  }
}

// 2. Retired look-up tools are neither listed nor callable directly.
for (const name of RETIRED_LOOKUP_TOOLS) {
  ok(!byName.has(name), `${name} is absent from tools/list`);
  const direct = await rpc("tools/call", { name, arguments: { booking_id: "TEST-FIXTURE-0000", reference: "OLA-TEST0", email: "fixture@example.invalid" } });
  ok(!!direct.error && !direct.result, `${name} cannot be called directly (${direct.error?.message ?? "returned a result"})`);
}

// 3. The handoff tool: navigation only, official domain, never echoes private input.
const portal = byName.get("get_booking_portal_link");
ok(!!portal, "get_booking_portal_link is listed");
ok(JSON.stringify(Object.keys(portal?.inputSchema?.properties ?? {}).sort()) === JSON.stringify(["locale", "section"]), "get_booking_portal_link takes only locale and section");
ok(portal?.inputSchema?.additionalProperties === false, "get_booking_portal_link rejects extra parameters in its schema");
for (const [args, want] of [[{ locale: "en" }, "/en/orders"], [{ locale: "ja", section: "orders" }, "/ja/orders"], [{ locale: "vi", section: "luggage" }, null]]) {
  const r = (await rpc("tools/call", { name: "get_booking_portal_link", arguments: args })).result;
  const sc = r?.structuredContent ?? {};
  let url = null; try { url = new URL(sc.url); } catch {}
  ok(!r?.isError && url?.protocol === "https:" && OFFICIAL_HOSTS.has(url.hostname) && !url.search && !url.hash && (want === null || url.pathname === want),
    `portal ${JSON.stringify(args)} → official https olachill.com page with no query (${sc.url})`);
  ok(sc.verification_required === true, `portal ${JSON.stringify(args)} says the traveller verifies on the website`);
  ok(JSON.stringify(Object.keys(sc).sort()) === JSON.stringify(["next_step", "url", "verification_required"]), `portal ${JSON.stringify(args)} returns no record data`);
}
const sneaky = await rpc("tools/call", { name: "get_booking_portal_link", arguments: { locale: "en", reference: "TEST-FIXTURE-0000", email: "fixture@example.invalid", surname: "Fixture" } });
const sneakyText = JSON.stringify(sneaky);
ok((sneaky.result?.isError === true || !!sneaky.error) && !/TEST-FIXTURE-0000|fixture@example\.invalid|Fixture"/.test(sneakyText.replace(/"name":"get_booking_portal_link"/, "")),
  "portal refuses reference/email/surname and never echoes them");

// 4. Public travel tools still work (read-only calls).
for (const name of PUBLIC_TOOLS) ok(byName.has(name), `public tool still listed: ${name}`);
const search = (await rpc("tools/call", { name: "search_travel_products", arguments: { query: "mt fuji day trip", limit: 3 } })).result;
ok(!search?.isError && JSON.stringify(search?.structuredContent ?? {}).includes("olachill.com"), "search_travel_products returns OlaChill products");
const veh = (await rpc("tools/call", { name: "search_charter_vehicles", arguments: { region: "japan", passengers: 30 } })).result;
ok(!veh?.isError, "search_charter_vehicles answers");
const transfers = (await rpc("tools/call", { name: "search_private_transfers", arguments: { airport: "NRT", destination: "Shinjuku", passengers: 4 } })).result;
ok(!transfers?.isError, "search_private_transfers answers");
const heli = (await rpc("tools/call", { name: "search_helicopter_experiences", arguments: { area: "tokyo", limit: 2 } })).result;
ok(!heli?.isError, "search_helicopter_experiences answers");
const noConfirm = (await rpc("tools/call", { name: "request_charter_quote", arguments: { region: "japan", pickup: "Tokyo", destination: "Hakone", date: "2027-01-10", passengers: 40, contact_name: "Fixture", contact_email: "fixture@example.invalid" } })).result;
ok(noConfirm?.isError === true, "request_charter_quote refuses without user_confirmed (nothing sent)");

// 5. Every tool a skill names exists on the deployed server.
for (const dir of fs.readdirSync(path.join(ROOT, "skills"))) {
  const text = fs.readFileSync(path.join(ROOT, "skills", dir, "SKILL.md"), "utf8");
  for (const m of text.matchAll(/`((?:get|search|list|request|check|recommend|render|create|cancel|update)_[a-z_]+)`/g)) {
    ok(byName.has(m[1]), `skills/${dir} names a deployed tool: ${m[1]}`);
  }
}

if (fails) { console.log(`\n✗ ${fails} live check(s) failed`); process.exit(1); }
console.log("\n✅ deployed MCP registry passes the booking-credential policy");

#!/usr/bin/env node
/** Offline checks for the plugin package: manifests, skill frontmatter and the booking-credential policy. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PUBLIC_TOOLS, RETIRED_LOOKUP_TOOLS, MCP_URL } from "./policy.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let fails = 0;
const ok = (cond, msg) => { console.log(`${cond ? "✓" : "✗"} ${msg}`); if (!cond) fails++; };
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

// Manifest
const plugin = JSON.parse(read(".claude-plugin/plugin.json"));
ok(plugin.name === "olachill-travel", "plugin.json name is olachill-travel");
ok(/^\d+\.\d+\.\d+$/.test(plugin.version ?? ""), `plugin.json version is semver (${plugin.version})`);
ok(!plugin.icon || fs.existsSync(path.join(ROOT, plugin.icon)), "plugin.json icon file exists");
for (const k of ["homepage", "privacyPolicyUrl"]) ok(new URL(plugin[k]).protocol === "https:" && new URL(plugin[k]).hostname === "olachill.com", `plugin.json ${k} is on https://olachill.com`);
ok(fs.existsSync(path.join(ROOT, "LICENSE")), "LICENSE file present for the declared license");

// MCP config: exactly the one public OlaChill server, no headers or secrets.
const mcp = JSON.parse(read(".mcp.json"));
const servers = Object.entries(mcp.mcpServers ?? {});
ok(servers.length === 1 && servers[0][0] === "olachill", ".mcp.json declares only the olachill server");
const [, srv] = servers[0] ?? [];
ok(srv?.type === "http" && srv?.url === MCP_URL, `.mcp.json points at ${MCP_URL}`);
ok(!srv?.headers && !srv?.env && !JSON.stringify(mcp).match(/token|secret|key|password/i), ".mcp.json holds no headers, env or secrets");

// Package layout: no stray copies of the plugin inside the repo.
const walk = (dir) => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
  const rel = path.join(dir, e.name);
  if (e.name === ".git" || e.name === "node_modules") return [];
  return e.isDirectory() ? walk(rel) : [rel];
});
const files = walk(".").map((f) => f.replace(/^\.\//, ""));
const allowed = /^(README\.md|LICENSE|\.mcp\.json|\.claude-plugin\/(plugin\.json|icon\.png)|skills\/[a-z0-9-]+\/SKILL\.md|scripts\/[a-z0-9-]+\.mjs|\.github\/workflows\/[a-z0-9-]+\.yml)$/;
const extra = files.filter((f) => !allowed.test(f));
ok(extra.length === 0, `no unexpected files in the package${extra.length ? `: ${extra.join(", ")}` : ""}`);

// Skills
const skillDirs = fs.readdirSync(path.join(ROOT, "skills"));
ok(skillDirs.length > 0, "at least one skill");
const docs = [["README.md", read("README.md")]];
for (const dir of skillDirs) {
  const file = `skills/${dir}/SKILL.md`;
  const text = read(file);
  docs.push([file, text]);
  const fm = text.match(/^---\n([\s\S]*?)\n---\n/);
  ok(!!fm, `${file} starts with YAML frontmatter`);
  ok(new RegExp(`^name: ${dir}$`, "m").test(fm?.[1] ?? ""), `${file} name matches its folder`);
  ok(/^description: .{20,}$/m.test(fm?.[1] ?? ""), `${file} has a description`);
  for (const name of text.matchAll(/`((?:get|search|list|request|check|recommend|render|create|cancel|update)_[a-z_]+)`/g)) {
    ok(PUBLIC_TOOLS.has(name[1]), `${file} names only public tools (${name[1]})`);
  }
  // Any line about references, PINs or codes must forbid collecting them, never ask for them.
  for (const line of text.split("\n").filter((l) => /\b(booking reference|reference number|reference and|PIN|one-time code|OTP|booking id)\b/i.test(l))) {
    ok(/\b(do not|don't|never|not)\b/i.test(line), `${file}: credential mention is a prohibition: "${line.trim().slice(0, 80)}"`);
  }
}
for (const [file, text] of docs) {
  const named = RETIRED_LOOKUP_TOOLS.filter((t) => text.includes(t));
  const allowedMention = file === "README.md" && named.every((t) => new RegExp(`${t}\`?[^.]*has been removed`).test(text));
  ok(named.length === 0 || allowedMention, `${file} does not direct Claude to a retired lookup tool`);
}
const booking = read("skills/booking-help/SKILL.md");
ok(booking.includes("get_booking_portal_link"), "booking-help uses the website handoff tool");

if (fails) { console.log(`\n✗ ${fails} check(s) failed`); process.exit(1); }
console.log("\n✅ plugin package checks passed");

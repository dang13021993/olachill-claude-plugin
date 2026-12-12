/** Shared rules for the plugin checks. Kept dependency-free on purpose. */

// Tools the plugin's skills may name. Matches the public tools/list of https://olachill.com/mcp.
export const PUBLIC_TOOLS = new Set([
  "search_travel_products", "recommend_japan_travel_options", "check_product_availability",
  "search_helicopter_experiences", "search_private_transfers", "search_charter_vehicles",
  "get_charter_quote", "request_charter_quote", "search_golf_packages", "search_chauffeur_services",
  "search_esim_plans", "list_olachill_services", "get_booking_portal_link",
  "render_travel_recommendations", "render_transport_quote",
]);

// Tools that looked up a customer's record from values typed into chat (reference + email).
// They were removed from the server and must never come back or be named by a skill.
export const RETIRED_LOOKUP_TOOLS = ["get_booking_status", "get_luggage_delivery_status", "get_quote_status"];

// Parameter names that work as a sign-in to someone's record.
export const CREDENTIAL_PARAM = /^(booking_?id|booking_?ref(erence)?|ref(erence)?|request_?id|order_?id|quote_?id|tracking(_?(id|number|code))?|pin|otp|one_?time_?code|verification_?code|code|access_?token|token|password|passcode|surname|last_?name|family_?name|date_?of_?birth|dob|birth_?date|account_?number)$/i;

// A read-only tool must not take contact identity either: together with any id it acts as a look-up key.
export const IDENTITY_PARAM = /(^|_)(e-?mail|phone|tel|name)$/i;

export const OFFICIAL_HOSTS = new Set(["olachill.com", "www.olachill.com"]);
export const MCP_URL = "https://olachill.com/mcp";

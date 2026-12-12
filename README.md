# OlaChill Travel — Claude Directory Plugin

Publisher: **MIA Co., Ltd. (MIA株式会社), Osaka, Japan**  
Website: https://olachill.com  
Support: partners@olachill.com  
Privacy: https://olachill.com/en/privacy-policy  
Terms: https://olachill.com/en/terms-of-service

This configuration-only Claude plugin connects to OlaChill's public remote MCP server at **https://olachill.com/mcp** and adds three skills: Japan travel discovery, private transport and charter quotes, and directions to OlaChill's official booking management pages. It contains no website source code, tokens, credentials, prices or customer data, and no backend of its own.

## Plugin components

- `.claude-plugin/plugin.json`: plugin metadata.
- `.mcp.json`: the remote OlaChill MCP server (`https://olachill.com/mcp`).
- `skills/japan-travel-finder/SKILL.md`: tours, experiences, tickets, ryokan, helicopters, golf, eSIM.
- `skills/private-transport/SKILL.md`: airport transfers, chauffeurs, coaches and user-confirmed charter quotation requests.
- `skills/booking-help/SKILL.md`: sends travellers to the official OlaChill booking pages; it never collects booking credentials in Claude.

## Existing bookings: website handoff only

Claude does not look up OlaChill booking records. The server's `get_booking_portal_link` tool takes only a language and an optional `orders` or `luggage` section, and returns an official `https://olachill.com` page where the traveller signs in or verifies access themselves. Booking references, email addresses, names, PINs and one-time codes are never requested in chat, never accepted as tool parameters and never placed in a URL. The earlier `get_booking_status` tool (reference plus email) has been removed from the server.

## Data handling

The public catalogue needs no login. Contact details are passed only when a traveller explicitly asks Claude to send a charter quotation request; that request does not book, reserve or charge anything. No card data is collected. Prices are starting prices, dated reference prices or estimates; final prices, terms and payment stay on olachill.com.

## Test prompts

- Find a Mt Fuji day tour from Tokyo under ¥15,000.
- Is a teamLab Planets ticket available on 2027-03-20?
- Find an airport transfer from Narita to Shinjuku for 4 adults and 4 large bags.
- Estimate a 45-seat bus from Tokyo to Hakone for 2027-03-20; do not submit a request.
- What options does OlaChill offer for helicopter sightseeing over Tokyo?
- Where can I securely check my OlaChill booking?

## Checks

`node scripts/check-plugin.mjs` validates the manifests and skills offline. `node scripts/check-live-mcp.mjs` reads the live `tools/list` from `https://olachill.com/mcp` and fails if any tool takes booking credentials, if a retired lookup tool still answers, or if a skill names a tool the server does not offer. Both run in GitHub Actions on every pull request.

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
- `skills/private-transport/SKILL.md`: airport transfers, chauffeurs, coaches and charter quotation requests, which send the traveller's contact details to OlaChill only after they confirm.
- `skills/booking-help/SKILL.md`: sends travellers to the official OlaChill booking pages; it never collects booking credentials in Claude.

## Existing bookings: website handoff only

Claude does not look up OlaChill booking records. For an existing booking, `get_booking_portal_link` takes only a language and an optional `orders` or `luggage` section and returns an official `https://olachill.com` page, where the traveller signs in on the website. No tool in this plugin retrieves a booking.

## Data handling

**Read-only tools.** Every tool except `request_charter_quote` is read-only. These tools take only trip details (place, date, number of travellers, luggage, budget, language) and take no name, email address, phone number, booking reference, password or payment data. They need no login.

**The one tool that sends personal data: `request_charter_quote`.** Claude calls it only after showing the trip details and price estimate and after the traveller explicitly agrees to send the request (`user_confirmed: true`).

- **What is sent:** the trip details (region, pickup, destination, dates, pickup time, passengers, luggage, vehicle), the traveller's name and email address, a phone number (required for Japan), and an optional company name and notes. The server also uses the caller's IP address to limit repeated requests.
- **Who receives it:** MIA Co., Ltd. (OlaChill). Japan requests go to OlaChill's charter desk; requests for Schengen Europe go to OlaChill's European charter desk at olachillbus.com. For Japan, OlaChill may ask vetted bus operators for a price using the trip details only; operators do not see the traveller's contact details. Confirmation emails are delivered through OlaChill's email provider.
- **What it is used for:** checking vehicle availability and emailing the traveller a quotation. The request does not book, reserve or charge anything, and it cannot read or change earlier requests or bookings.
- **Retention and rights:** handled under the [OlaChill privacy policy](https://olachill.com/en/privacy-policy). Requests to see, correct or delete data: booking@olachill.com.

No card data is collected. Prices are starting prices, dated reference prices or estimates; final prices, terms and payment stay on olachill.com.

## Test prompts

- Find a Mt Fuji day tour from Tokyo under ¥15,000.
- Is a teamLab Planets ticket available on 2027-03-20?
- Find an airport transfer from Narita to Shinjuku for 4 adults and 4 large bags.
- Estimate a 45-seat bus from Tokyo to Hakone for 2027-03-20; do not submit a request.
- What options does OlaChill offer for helicopter sightseeing over Tokyo?
- Where can I securely check my OlaChill booking?

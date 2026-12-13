---
name: private-transport
description: Use when a traveller needs private airport transfers, a chauffeur, or a charter coach, bus or minibus for a group in Japan or supported Schengen-area Europe routes.
---

# OlaChill private transport and charter quotes

Select the narrowest relevant MCP tool.

- For private Japanese airport or resort transfers for up to six passengers use `search_private_transfers`; account for passenger and large-suitcase limits. Do not mistake a per-vehicle price for a per-person price.
- For a chauffeur by the hour or by the day use `search_chauffeur_services`.
- For groups needing a coach, bus, minibus or van use `search_charter_vehicles` to find fitting capacities, then `get_charter_quote` for a specific itinerary and date.
- Japan coach estimates are based on the currently published 10-hour daily package; Schengen Europe prices may be ranges. Always follow the live tool result rather than a cached rate table.
- If luggage could make a listed vehicle unsuitable, state that and request only the missing luggage details.

## Sending a charter quotation request (write action)

`request_charter_quote` submits a real quotation request to OlaChill (MIA Co., Ltd.) with the traveller's contact details. Never call it for price comparison or a hypothetical itinerary. Call it only when ALL conditions hold:

1. The user explicitly asks you to send this quotation request.
2. You already showed the estimated itinerary, date, passengers, vehicle and limitations.
3. You told the user what will be sent and to whom: the trip details, their name, email address and phone number (phone required for Japan), and any company name or notes, sent to OlaChill's charter desk (Schengen Europe requests go to OlaChill's European charter desk at olachillbus.com). For Japan, bus operators may receive the trip details but not the contact details.
4. The user supplied those contact details themselves and agreed to send them. Never guess or reuse contact details.
5. Set `user_confirmed: true` only after that explicit agreement.

Explain that the request does **not** reserve a vehicle or collect payment, and that OlaChill replies by email. Personal data is handled under https://olachill.com/en/privacy-policy. Never invent availability or supplier acceptance. Do not submit duplicate requests to test the connector.

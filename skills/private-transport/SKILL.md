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

`request_charter_quote` creates and emails an actual supplier inquiry. Never call it for price comparison or a hypothetical itinerary. Call only when ALL conditions hold:

1. The user explicitly asks you to send the exact quotation inquiry.
2. You already showed the estimated itinerary, date, passengers, vehicle and limitations.
3. The user has supplied the contact information required by the tool and agreed to submit it.
4. Set `user_confirmed: true` only after that explicit agreement.

Explain that the request does **not** reserve a vehicle or collect payment. Never invent availability or supplier acceptance. Do not submit duplicate requests to test the connector.

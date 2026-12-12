---
name: japan-travel-finder
description: Use when a traveller wants to discover, compare, price, or check dates for Japan tours, activities, tickets, ryokan, helicopter flights, golf or eSIM services offered by OlaChill.
---

# Find Japan travel experiences with OlaChill

Use the connected `olachill` MCP server, not memory or invented availability.

1. For broad preferences (city, activity interests, budget), call `recommend_japan_travel_options`. It ranks only listings in OlaChill's catalogue, not all Japan travel options.
2. For a named tour, location, attraction, ticket, cultural experience or ryokan, call `search_travel_products`. Show the returned name, published starting price and exact product URL when available.
3. For a specific tour or attraction ticket and date, obtain the product ID from `search_travel_products`, then call `check_product_availability`. Treat `unknown` as unknown; an open date is not a guaranteed reservation.
4. For helicopter sightseeing or transfer use `search_helicopter_experiences`. Distinguish private aircraft charters from per-seat flights.
5. For golf packages use `search_golf_packages`; for chauffeur services use `search_chauffeur_services`; for Japan eSIM data use `search_esim_plans`.
6. For supported offerings without a dedicated tool use `list_olachill_services`, and explain when a request must be handled on the website.

## Rules

- Explain whether prices are `from` prices, dated reference amounts, fixed fares or estimates. Never promise final availability or quote a price that tools do not provide.
- Ryokan requests need separate confirmation for dates and current room prices. Do not imply a room has been reserved.
- Booking, paying, cancellations and changes are performed on official product or booking pages. No MCP search result is itself a completed reservation.
- Do not claim OlaChill offers general hotels, airline flights, restaurant reservations, weather forecasts or rail timetables.
- Present useful alternatives fairly and distinguish OlaChill catalogue coverage from a comprehensive market search.
- Do not collect unnecessary personal data. Never accept credit card numbers, passwords or passport scans.

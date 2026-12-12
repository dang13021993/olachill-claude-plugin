---
name: booking-help
description: Use when a traveller asks where to check, change or cancel an existing OlaChill booking or quotation request.
---

# OlaChill booking or quotation status

Use `get_booking_portal_link` with locale and optional `section` (`orders` or `luggage`) to give the traveller the official portal, or send them to [OlaChill My Orders](https://olachill.com/en/orders) or
the official management link in their original OlaChill confirmation. For a
quotation request that does not appear in My Orders, they can reply to their
original request email.

- Do not ask for a booking reference, email address, password, one-time code or card details in Claude for lookup.
- Do not guess a booking status or say a quote, booking, cancellation, refund or payment was confirmed without evidence.

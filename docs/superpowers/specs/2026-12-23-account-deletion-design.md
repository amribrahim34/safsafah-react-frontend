# Account deletion, and product links in admin orders

## Intent
Customers can delete their account and personal data; the shop keeps order history, with the
customer's name, so past orders can still be checked.

## Rules
- The `users` row stays, anonymised: name kept; email replaced by an undeliverable placeholder;
  mobile, password, google_id, points removed; all sessions/tokens revoked.
- Deleted: cart, wishlist, beauty profile, device tokens, reward/wallet, password reset tokens,
  addresses no order uses, contact details on gift-wheel spins.
- Kept: orders, their delivery address and phone, accounting records, reviews (under the name).
- A deleted account is never matched again by login, Google, guest or manual orders.
- Collaborators cannot delete themselves (money may be owed); they are told to contact us.

## Surfaces
- API: authenticated delete endpoint for website and app; admin delete endpoint.
- Store: "Delete my account" on the account page, with confirmation, then sign-out.
- Admin: delete button on the customer page, "deleted" label; product thumbnail on the order page,
  linking to the product on the website (new tab).
- Privacy policy (and any other policy that mentions data): say what is deleted and kept.

## Approaches
1. Anonymise the row (chosen): orders keep their name and address with no schema rewrite.
2. Copy name/address onto orders, then delete the row: cleaner, but touches every order reader.
3. Flag only (soft delete): simplest, but keeps personal data, which defeats the request.

## Non-goals
No "new customer" form. No iOS/Android UI in this change.

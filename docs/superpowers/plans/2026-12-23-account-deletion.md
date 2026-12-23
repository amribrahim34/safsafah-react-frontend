# Account Deletion Implementation Plan

**Goal:** customers delete their account and personal data; order history keeps their name.

**Spec:** ../specs/2026-12-23-account-deletion-design.md

## Global Constraints
- The `users` row is anonymised, never deleted. Orders, their address and phone, accounting stay.
- Collaborators cannot be deleted through this.

## Review Focus
- A `guest_token` (issued to whoever types a mobile at checkout) must not delete the account.
- An admin token on the customer delete endpoint must be refused.
- Old orders with no `recipient_phone` must keep the phone before the mobile is cleared.
- Deleting twice must be harmless.
- The same mobile ordering again must create a fresh customer, not revive the old one.

## Tasks
1. Laravel (`tests/Feature/Profile/AccountDeletionTest.php` first): migration `users.anonymized_at`;
   `App\Services\AccountDeletionService::delete(User): void`; `DELETE /api/profile`,
   `DELETE /api/app/profile`, `DELETE /api/admin/users/{user}` (204; 403 guest/admin token;
   409 collaborator); admin user resources gain `deleted_at` and hide contact data.
2. Admin: delete button and "deleted" label on the customer page; thumbnail and website link on
   the order page (`https://safsafah.com/ar/product/{id}`). Check: `npm run build`.
3. Store: delete section on the account page with confirmation; privacy policy text and date.
   Check: `npm test`, `npm run build`.

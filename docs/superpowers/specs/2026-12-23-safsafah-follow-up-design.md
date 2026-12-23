# Safsafah Follow-up: a small CRM inside the admin panel

## Context

As orders and chats grow, it gets hard to know who was contacted, who confirmed, and who was
offered what. Orders agreed on WhatsApp or Messenger sometimes never get recorded. One person
answers customers from one phone. The goal is to lose no customer and no order.

What exists today:
- A "new order" screen already records WhatsApp orders and finds the customer by phone
  (`safsafah-admin/src/pages/Orders/NewOrder.tsx`, `safsafah-laravel/app/Services/Admin/ManualOrderService.php`).
- Orders have statuses. Customers have a list and a detail page.
- There is no contact note, no "last contacted", no follow-up date and no offer history.

## Goals and limits

- **Goals:** one daily list of who to act on; save a chat in seconds; see each order's follow-up
  state and each customer's history.
- **Not in this version:** automatic WhatsApp or Messenger capture, bulk messaging, assigning work
  to staff, sales pipeline stages, MCP tools, storefront changes.
- **It has failed if:** adding a chat takes long enough to be skipped, or the Today list fills with
  noise and stops being read.
- **Constraints:** used mostly on a phone; admin UI in Arabic (RTL); no new subscription.

## Approaches

| Option | Trade-off | Decision |
|---|---|---|
| A. Inside the admin panel | No new cost, next to orders; unadded chats are missed | **Chosen** |
| B. A plus automatic WhatsApp capture | Needs a Meta-approved partner, possibly paid | Later, if chats are still forgotten |
| C. Ready-made CRM | Monthly fee, history split from orders | Rejected |

## What you will see

1. **Today** (new first item under sales in the menu)
   - New orders nobody has contacted.
   - Follow-ups due today or overdue, each with its reason.
   - Each row has: open WhatsApp, log result, postpone, done.
2. **Quick add** (button on every screen): name, phone (optional for Messenger), channel, what
   they asked, remind-me date (default tomorrow). "Turn into order" opens the new order screen
   already filled in.
3. **On each order:** buttons "Confirmed", "No answer", "Note". The orders list shows a badge:
   not contacted / no answer (with count) / contacted.
4. **Customer page:** orders, contacts, offers and reminders in one timeline, plus last contact
   date. "Log offer" records the text, an optional promo code and the date.
5. **Customers list filters:** not contacted in 30 days, never offered, bought but not in 60 days.

## Rules

- A customer is identified by phone number, normalized with `App\Support\EgyptianMobile`.
- A contact can exist without an order or an account, so leads do not pollute the users list.
- Website and manual orders create or link the contact automatically.
- "Confirmed" moves the order to CONFIRMED through `OrderService::updateOrderStatus`, so the
  customer gets the same email as today.
- "No answer" keeps the status and sets a reminder for tomorrow.
- WhatsApp opens with a ready Arabic message (confirm, no answer, check-in, refill). You send it
  yourself, then tap "sent" to log it.
- Reminders: **check-in** 5 days after an order is COMPLETED. **Refill** when a product is likely
  to run out, using a new optional "lasts about N days" product field. No value, no reminder.
- A customer who asks not to be contacted is marked and gets no reminders or offers.
  If they write to us again, quick add still sets a reminder, and order reminders stay.
- Deleting an account also deletes its CRM contact, notes and reminders
  (`app/Services/AccountDeletionService.php`).

## Data (safsafah-laravel)

- `crm_contacts`: name, mobile (unique, optional), channel, user_id, last_contacted_at, opted_out_at.
- `crm_activities`: contact_id, order_id, type (note, contact, offer), outcome, body,
  promo_code_id, admin_id.
- `crm_follow_ups`: contact_id, order_id, kind (manual, check-in, refill), due_on, note, done_at.
- `products.refill_days`, optional.

## Build order (each stage is usable on its own)

1. Contacts, quick add, Today list, order follow-up buttons and badges.
2. Customer timeline, offer log, customer filters.
3. Check-in and refill reminders, the product field, a daily 10:00 Cairo summary email.

## Code to reuse

- Laravel: `Admin/OrderController` and `routes/admin.php` patterns, `OrderObserver` (create the
  contact and schedule reminders there, after commit, never breaking the order as in
  `AdminNotifier`), `ManualOrderService::findCustomer`, `routes/console.php` for scheduled work.
- Admin: `components/ui/*` (Modal, AppInput, AppSelect, SegmentedFilter, Pagination),
  `services/orderService.ts` pattern, `components/Layout/AdminSidebar.tsx`.

## My calls, check these while reading

- Past orders are imported as contacts with no reminders, so day one is not flooded.
- Refill and check-in reminders depend on orders being marked COMPLETED.
- The daily summary goes by email. A phone push would be extra work.
- Check-in after 5 days; the inactivity filters use 30 and 60 days.

## Verification

- Pest tests (`safsafah-laravel/tests/Feature/Admin`): phone matching, contact linking on website
  and manual orders, Today list contents, confirm and no-answer, reminder scheduling, account
  deletion removing CRM data, a CRM failure not blocking an order.
- Admin: `npm run build` and `npm run lint`, then walk through on a phone-sized screen with local
  data: quick add, turn into order, confirm, check the Today list.

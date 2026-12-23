# Safsafah Follow-up, Stage 2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** A customer list with filters, one page per customer with their full history, an offer log and a do-not-contact switch.

**Architecture:** Four endpoints over the stage 1 tables; two admin pages. No migration: `crm_contacts.opted_out_at`, the `offer` activity type and `crm_activities.promo_code_id` already exist.

**Spec:** `docs/superpowers/specs/2026-12-23-safsafah-follow-up-design.md`

## Global Constraints

- Admin UI is Arabic, RTL, usable at 390px. No new packages, no storefront changes, no migration.
- Inactivity: not contacted in **30** days; bought but not in **60** days.
- A customer marked do-not-contact gets no offers and no reminders.

## Review Focus

- Merging a phoneless chat into a numbered contact must not lose do-not-contact (Task 1).
- A canceled, failed or refunded order is not "bought" (Task 1).
- Opting out must not drop the reminder needed to deliver a pending order (Task 1).
- A double tap on save must not log an offer twice (Task 2, button disabled while pending).

### Task 1: API (safsafah-laravel)

**Files:** `CrmController`, `routes/admin.php`, `CrmContactService`, new `app/Services/Crm/CrmCustomerService.php`, `CrmContactResource`, `OrderResource`, requests `GetCrmContactsRequest`, `StoreCrmOfferRequest`, `UpdateCrmContactRequest`; test `tests/Feature/Crm/CrmCustomerTest.php`.

**Produces** (under `/api/admin/crm`):
- `GET contacts?search&filter=stale|never_offered|lapsed|opted_out&page` → paginated `{data, meta}`, 20 a page, newest contact first. Item: `Contact + {opted_out_at, orders_count, last_order_at, last_offer_at}`. Search matches name or number (typed any way). `stale`, `never_offered`, `lapsed` leave out opted-out customers.
- `GET contacts/{contact}` → `Contact + {opted_out_at, orders: [{id,status,total,created_at}], activities: [{id,type,outcome,body,order_id,promo_code,created_at}], follow_ups: FollowUp[]}` (open follow-ups only, newest first elsewhere).
- `POST contacts/{contact}/offers` `{body, promo_code_id?}` → 201. Sets `last_contacted_at`. 422 when opted out.
- `PATCH contacts/{contact}` `{opted_out: bool}`. Opting out closes open follow-ups that have no order.
- `OrderResource.crm_contact_id`.
- `adoptMobile` keeps the earlier `opted_out_at` and the later `last_contacted_at` of the two.

- [ ] Failing tests: each filter includes and excludes the right customers; search by name and by `+20` number; offer logged, shown with its code, refused when opted out; opt-out closes chat reminders but not an order's; merge keeps opt-out; show returns orders, history and open reminders.
- [ ] Implement, full suite compared with the 39 known failures, commit.

### Task 2: Admin pages (safsafah-admin)

**Files:** `services/crmService.ts`, `pages/Customers/Customers.tsx`, `pages/Customers/CustomerDetail.tsx`, `components/crm/OfferModal.tsx`, `App.tsx`, `AdminSidebar.tsx`, `pages/FollowUp/Today.tsx`, `pages/Orders/OrderForm.tsx`.

- [ ] `/customers`: search, filter pills (all, 30 days, never offered, 60 days, do not contact), cards with name, number, orders, last contact, last offer; `Pagination`.
- [ ] `/customers/:id` (wrapped in `PerRecord`): number, WhatsApp, open reminders with `FollowUpActions`, "log offer" (text, optional promo code, WhatsApp with that text), do-not-contact switch with confirmation, one timeline of orders, contacts, notes and offers, newest first.
- [ ] Menu item "سجل العملاء"; names on Today and the order page link to the customer.
- [ ] Build, lint (7 known errors), walk through at 390px on a throwaway database, commit.

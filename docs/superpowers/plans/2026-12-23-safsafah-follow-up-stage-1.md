# Safsafah Follow-up, Stage 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Quick add of chats, a Today list, and order follow-up (confirmed / no answer / note) with badges.

**Architecture:** Three `crm_*` tables in the Laravel API. Orders link to a contact automatically from the order observer, after commit and never blocking the order. The admin panel adds a Today page, a quick-add modal and follow-up controls on orders.

**Tech Stack:** Laravel 12 + Pest 4 (sqlite in memory); React 19, React Query, Tailwind, react-router.

**Spec:** `docs/superpowers/specs/2026-12-23-safsafah-follow-up-design.md` (this repo)

Paths are relative to `/home/amr-ibrahim/Desktop/safsafah/code/`. Each repo is committed separately, on `main`.

## Global Constraints

- Admin UI text is Arabic, RTL, and must work on a 390px wide screen.
- Phones are stored as `01XXXXXXXXX` through `App\Support\EgyptianMobile::normalize`.
- "Today" and "tomorrow" are Cairo dates: `now('Africa/Cairo')->toDateString()` (the app timezone is UTC).
- A CRM failure never breaks placing or updating an order (`DB::afterCommit` + `rescue`, as in `AdminNotifier`).
- No new packages, no storefront changes.
- Stage 2 (timeline, offers, filters, opt-out switch) and stage 3 (check-in, refill, email) are not built here.

## Review Focus

- One customer typed as `+20 101...`, `0101...` or in Arabic digits must stay one contact (Task 1).
- A pending order whose reminder was closed must come back to Today, not vanish (Task 3).
- CRM tables failing must still let the order be placed (Task 2).
- A reminder due "tomorrow" added at 00:30 Cairo is the next Cairo day (Task 3).
- A double tap on "Confirmed" must not send the customer a second email (Task 3).

---

### Task 1: Tables, models and contact matching

**Files** (in `safsafah-laravel`):
- Create: `database/migrations/2026_12_23_000004_create_crm_tables.php`
- Create: `app/Models/CrmContact.php`, `CrmActivity.php`, `CrmFollowUp.php`
- Create: `app/Enums/CrmChannelEnum.php`, `CrmOutcomeEnum.php`
- Create: `app/Services/Crm/CrmContactService.php`
- Modify: `app/Models/Order.php`
- Test: `tests/Feature/Crm/CrmContactTest.php`

**Interfaces (Produces):**
- `crm_contacts`: id, name, mobile (nullable, unique), channel, user_id (nullable, nullOnDelete), last_contacted_at (nullable), opted_out_at (nullable), timestamps.
- `crm_activities`: id, contact_id (cascade), order_id (nullable, cascade), type (`note|contact|offer`), outcome (nullable), body (nullable text), promo_code_id (nullable), admin_id (nullable), timestamps.
- `crm_follow_ups`: id, contact_id (cascade), order_id (nullable, cascade), kind (`manual|check_in|refill`), due_on (date), note (nullable), done_at (nullable), timestamps. Index `(done_at, due_on)`.
- `orders.crm_contact_id` (nullable, nullOnDelete).
- `CrmChannelEnum`: `WHATSAPP, MESSENGER, PHONE, WEBSITE`. `CrmOutcomeEnum`: `REACHED, CONFIRMED, MESSAGED, NO_ANSWER, NOTE`.
- `CrmContactService::findOrCreate(string $name, ?string $mobile, CrmChannelEnum $channel, ?int $userId = null): CrmContact`. Matches by normalized mobile, else by `userId` when there is no Egyptian mobile. An existing name and channel are kept; a missing `user_id` is filled in (from `$userId` or `ManualOrderService::findCustomer`).
- `CrmContactService::adoptMobile(CrmContact $contact, string $mobile): CrmContact`. Gives a phoneless contact its number; if another contact has it, moves activities and follow-ups there, deletes the phoneless one and returns the other.
- `Order::crmContact()`, `Order::crmActivities()`.

- [ ] **Step 1: Write the failing tests**

```php
test('every way of typing a number is one contact', function () {
    $service = app(CrmContactService::class);
    $first = $service->findOrCreate('Mona', '+20 101 234 5678', CrmChannelEnum::WHATSAPP);
    $second = $service->findOrCreate('Other', '٠١٠١٢٣٤٥٦٧٨', CrmChannelEnum::PHONE);

    expect($second->id)->toBe($first->id)
        ->and($second->name)->toBe('Mona')
        ->and($second->mobile)->toBe('01012345678');
});

test('a messenger contact needs no number', function () {
    // two calls with mobile null and no userId
    expect(CrmContact::count())->toBe(2);
});

test('adopting a number that already exists merges the two', function () {
    // $known has the mobile; $phoneless has one activity and one follow-up
    expect($result->id)->toBe($known->id)
        ->and($known->activities)->toHaveCount(1)
        ->and($known->followUps)->toHaveCount(1)
        ->and(CrmContact::find($phoneless->id))->toBeNull();
});
```

- [ ] **Step 2:** `php artisan test tests/Feature/Crm` → FAIL (class not found).
- [ ] **Step 3:** Write the migration, enums, models and service as above.
- [ ] **Step 4:** `php artisan test tests/Feature/Crm` → PASS.
- [ ] **Step 5:** Commit: `Add the follow-up contact tables and phone matching`.

### Task 2: Link orders, backfill and account deletion

**Files:**
- Create: `app/Services/Crm/CrmOrderSync.php`, `app/Console/Commands/CrmBackfill.php`
- Modify: `app/Observers/OrderObserver.php`, `app/Services/AccountDeletionService.php`, `app/Services/Admin/ManualOrderService.php`, `app/Http/Requests/Admin/StoreManualOrderRequest.php`
- Test: `tests/Feature/Crm/CrmOrderSyncTest.php`

**Interfaces:**
- Consumes: `CrmContactService` (Task 1).
- Produces: `CrmOrderSync::orderCreated(Order $order): void`, `orderStatusChanged(Order $order): void`, `link(Order $order): void` (contact only, used by the backfill). Manual order payload accepts optional `crm_contact_id`.
- Phone of an order: `recipient_phone ?: user->mobile`. Name: `address->name ?: user->name`.
- `orderCreated`: `link`, then set `done_at` on that contact's open `manual` follow-ups with no order (the chat became an order). Channel `WEBSITE` for new contacts.
- `orderStatusChanged`: when the order is no longer PENDING, close its open follow-ups.
- `ManualOrderService::create` with `crm_contact_id` for a phoneless contact calls `adoptMobile` before `Order::create`.
- `php artisan crm:backfill`: links every order without a contact, skips users with `anonymized_at`, creates no follow-ups, safe to run twice.

- [ ] **Step 1: Write the failing tests** (orders placed through `POST /api/admin/orders`, as in `ManualOrderTest`)

```php
test('an order creates and links the contact', function () {
    expect(Order::sole()->crmContact->mobile)->toBe('01012345678')
        ->and(CrmFollowUp::count())->toBe(0);
});
test('an order closes the chat reminder', function () { expect($followUp->fresh()->done_at)->not->toBeNull(); });
test('turning a phoneless chat into an order keeps its history', function () {
    expect(CrmContact::sole()->id)->toBe($contact->id)->and(CrmContact::sole()->mobile)->toBe('01012345678');
});
test('a broken CRM does not stop the order', function () {
    Schema::drop('crm_follow_ups');
    postJson('/api/admin/orders', manualOrder($this->product))->assertCreated();
});
test('backfill links old orders once and adds no reminders', function () { /* run twice: 1 contact, 0 follow-ups */ });
test('deleting an account removes its contact and notes', function () {
    app(AccountDeletionService::class)->delete($user);
    expect(CrmContact::count())->toBe(0)->and(CrmActivity::count())->toBe(0)
        ->and($order->fresh())->not->toBeNull();
});
```

- [ ] **Step 2:** `php artisan test tests/Feature/Crm` → new tests FAIL.
- [ ] **Step 3:** Implement. Observer calls wrap in `DB::afterCommit(fn () => rescue(...))`. Deletion removes contacts matching `user_id` or the normalized mobile, before the mobile is cleared.
- [ ] **Step 4:** `php artisan test tests/Feature/Crm tests/Feature/Order tests/Feature/Admin` → PASS.
- [ ] **Step 5:** Commit: `Link orders to follow-up contacts and clear them on account deletion`.

### Task 3: Admin API

**Files:**
- Create: `app/Http/Controllers/Admin/CrmController.php`, `app/Services/Crm/CrmFollowUpService.php`
- Create: `app/Http/Requests/Admin/StoreCrmContactRequest.php`, `LogCrmOutcomeRequest.php`, `UpdateCrmFollowUpRequest.php`
- Create: `app/Http/Resources/Admin/CrmContactResource.php`, `CrmFollowUpResource.php`
- Modify: `routes/admin.php`, `app/Http/Resources/Admin/OrderResource.php`, `app/Services/Admin/OrderService.php`
- Test: `tests/Feature/Crm/CrmApiTest.php`

**Interfaces:**
- Consumes: Tasks 1 and 2; `Admin\OrderService::updateOrderStatus($id, $status)`.
- Produces, all under `/api/admin/crm`, admin auth:
  - `GET today` → `{orders: OrderResource[], follow_ups: FollowUp[]}`. `orders`: PENDING with no open follow-up for that order, oldest first. `follow_ups`: open, `due_on <=` Cairo today, oldest first.
  - `POST contacts` `{name, mobile?, channel, note, remind_on?}` → 201 `{data: Contact}`. Adds a `note` activity and a `manual` follow-up; `remind_on` defaults to Cairo tomorrow. A non-Egyptian mobile is 422.
  - `GET contacts/{contact}` → `{data: Contact}`.
  - `POST orders/{order}/log` `{outcome: CONFIRMED|NO_ANSWER|MESSAGED|NOTE, note?}`.
  - `POST follow-ups/{followUp}/log` `{outcome: REACHED|MESSAGED|NO_ANSWER|NOTE, note?, next_on?}`.
  - `PATCH follow-ups/{followUp}` `{due_on?, done?}`.
- `Contact` = `{id, name, mobile, channel, user_id, last_contacted_at}`. `FollowUp` = `{id, due_on, kind, note, order_id, order_status, contact: Contact}`.
- `OrderResource.follow_up` (when `crmActivities` loaded, in list, show and today) = `{state: 'not_contacted'|'no_answer'|'contacted', no_answer_count, activities: [{id, outcome, body, created_at}]}`. State comes from the latest `contact` activity.

**Outcome rules** (`note` is required for NOTE):

| Outcome | Activity type | On an order | On a follow-up |
|---|---|---|---|
| CONFIRMED | contact | status → CONFIRMED; 422 unless PENDING | not allowed |
| NO_ANSWER | contact | one open follow-up, due tomorrow | due tomorrow |
| MESSAGED | contact | one open follow-up, due tomorrow, note "waiting for reply" (Arabic) | done; new one on `next_on` if given |
| REACHED | contact | not allowed | done; new one on `next_on` if given |
| NOTE | note | nothing else | nothing else |

Every `contact` outcome except NO_ANSWER sets `last_contacted_at`.

- [ ] **Step 1: Write the failing tests**

```php
test('today lists pending orders without a reminder and due follow-ups', function () { /* one of each, plus a future follow-up and a CONFIRMED order that are absent */ });
test('no answer moves the order to tomorrow', function () {
    // not in today.orders; follow-up due Cairo tomorrow; state no_answer, count 1; a second tap keeps one open follow-up, count 2
});
test('a pending order comes back when its reminder is closed', function () { /* PATCH done:true → in today.orders */ });
test('confirming twice sends one email and fails the second time', function () {
    Event::fake([OrderStatusChanged::class]);
    postJson($url, ['outcome' => 'CONFIRMED'])->assertOk();
    postJson($url, ['outcome' => 'CONFIRMED'])->assertStatus(422);
    Event::assertDispatchedTimes(OrderStatusChanged::class, 1);
});
test('tomorrow is the Cairo day', function () {
    $this->travelTo(Carbon::parse('2027-01-10 00:30', 'Africa/Cairo'));
    // quick add without remind_on → due_on 2027-01-11
});
test('quick add reuses the contact and refuses a bad number', function () {});
test('reached closes the reminder and can set the next one', function () {});
test('customers cannot use it', function () {});
```

- [ ] **Step 2:** `php artisan test tests/Feature/Crm` → FAIL (404).
- [ ] **Step 3:** Implement per the interfaces and table.
- [ ] **Step 4:** `php artisan test` → all PASS.
- [ ] **Step 5:** Commit: `Add the follow-up admin API`.

### Task 4: Admin panel, Today page and quick add

**Files** (in `safsafah-admin/src`):
- Create: `services/crmService.ts`, `lib/whatsapp.ts`, `pages/FollowUp/Today.tsx`, `components/crm/QuickAddModal.tsx`, `components/crm/FollowUpActions.tsx`
- Modify: `App.tsx`, `components/Layout/AdminSidebar.tsx`, `components/Layout/AdminLayout.tsx`

**Interfaces:**
- Consumes: the Task 3 endpoints.
- Produces: `crmService.ts` with `getToday()`, `createContact(payload)`, `getContact(id)`, `logOrder(orderId, payload)`, `logFollowUp(id, payload)`, `updateFollowUp(id, payload)`; types `Contact`, `FollowUp`, `FollowUpState`, `CrmOutcome`.
- `whatsappUrl(mobile: string, text: string): string` → `https://wa.me/2{mobile}?text={encoded}`.
- `<FollowUpActions target={{order}} | {{followUp}} />`: the outcome buttons allowed by the Task 3 table, "فتح واتساب" with the confirm or no-answer text, then a "تم الإرسال" button that logs MESSAGED. Invalidates `['crm-today']`, `['orders']`, `['order', id]`.

Ready messages in `lib/whatsapp.ts`:
- confirm: `أهلاً {name}، معاكي صفصافة. بنأكد طلبك رقم {id} بإجمالي {total} ج.م. نأكد الشحن؟`
- no answer: `أهلاً {name}، حاولنا نكلمك بخصوص طلبك رقم {id} من صفصافة. إمتى يناسبك نتواصل؟`
- chat follow-up: `أهلاً {name}، معاكي صفصافة.`

Page: route `/follow-up`, menu item "متابعة النهارده" first under "المبيعات والعملاء". Two card sections, orders then reminders, each row stacked for phones: name, phone, reason, actions, postpone (tomorrow / 3 days / date), done. Empty state "مفيش حاجة مستنياكي النهارده". Quick add is a floating button on every `AdminLayout` screen; fields name, phone, channel, what they asked, remind date (prefilled tomorrow); after saving it offers "تحويل لطلب" → `/orders/new?contact={id}`.

- [ ] **Step 1:** Write the service, helper, components, page and wiring.
- [ ] **Step 2:** `npm run build && npm run lint` → no new errors.
- [ ] **Step 3:** Commit: `Add the Today follow-up page and quick add`.

### Task 5: Admin panel, orders

**Files:**
- Modify: `services/orderService.ts`, `pages/Orders/OrdersTable.tsx`, `pages/Orders/OrderForm.tsx`, `pages/Orders/NewOrder.tsx`

**Interfaces:**
- Consumes: `OrderResource.follow_up`, `FollowUpActions`, `getContact(id)`.
- Produces: `Order.follow_up?: {state, no_answer_count, activities}`; `CreateOrderPayload.crm_contact_id?: number`.

- [ ] **Step 1:** Orders list badge, only for PENDING or contacted orders: "لم يتم التواصل" (amber), "لم يرد (n)" (red), "تم التواصل" (green).
- [ ] **Step 2:** Order page: a follow-up card with `FollowUpActions` and the activity history.
- [ ] **Step 3:** New order: with `?contact={id}`, prefill phone (and run the lookup) and name, and send `crm_contact_id`.
- [ ] **Step 4:** `npm run build && npm run lint` → no new errors.
- [ ] **Step 5:** Run both apps on local data at 390px width: quick add, turn into order, "لم يرد", confirm, check Today and the badges. Screenshot each.
- [ ] **Step 6:** Commit: `Show order follow-up and prefill orders from a chat`.

## Release (ask before doing)

Push `safsafah-laravel` and `safsafah-admin`, run `php artisan migrate` then `php artisan crm:backfill` on the server, and deploy the admin build.

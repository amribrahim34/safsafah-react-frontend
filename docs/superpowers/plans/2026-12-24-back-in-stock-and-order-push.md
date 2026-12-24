# Back-in-stock alerts and order push Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** App users get a push for their order's progress, and shoppers can ask to be told when an unavailable product returns.

**Architecture:** The Laravel API gains one "push to a customer" service used by order listeners and by a stock-alert sender. Requests live in a `stock_alerts` table; a scheduled command sends for products that are available again. Website, admin, Android and iOS only add UI over the new endpoints.

**Tech Stack:** Laravel 12 + Pest 4, Next.js 16, React + Vite (admin), Kotlin/Compose, SwiftUI.

**Spec:** `safsafah-react-frontend/docs/superpowers/specs/2026-12-24-back-in-stock-and-order-push-design.md`

## Global Constraints

- All repos sit in `/home/amr-ibrahim/Desktop/safsafah/code/`. Commit straight to `main` and push; never create branches.
- Stage files by path. Leave `.agents/`, `skills-lock.json`, `tetra-ar-mobile.png` and `.mcp.json` alone.
- Button text: `أبلغني عند التوفر` / `Notify me when available`. After sending: `هنبلغك أول ما يتوفر` / `We'll let you know`.
- The Arabic brand name is `صفصافة`.
- No CRM integration, no automatic WhatsApp/SMS, no button on product cards, no order push for guests.
- Frontend: read the relevant guide in `node_modules/next/dist/docs/` before writing code (AGENTS.md).
- iOS: texts via `L("عربي", "English")`; no new third-party packages; the repo is public; never POST to production from tests.
- Tests never call real FCM or SMTP (`fakeFirebaseCredentials()`, `fakeFcm()`, `Mail::fake()`).
- A repo's README gets one line about the feature in the same commit.

## Review Focus

1. Mail server or FCM down while sending: the request stays waiting and is retried, not lost.
2. A signed-in account with a placeholder email (mobile-only signup): the shopper is asked for an email, not silently accepted.
3. A product switched off again before the scheduled run: nothing is sent.
4. Double tap, repeated request, or overlapping runs: one row and one message.
5. Mobile in Arabic digits or `+20` form, email with capitals or spaces: normalised; a bad value gets a 422.

---

### Task 1: Order push notifications (safsafah-laravel)

**Files:**
- Create: `app/Services/Push/PushMessage.php`, `app/Services/Push/CustomerPush.php`, `app/Listeners/SendOrderPush.php`, `app/Listeners/SendOrderStatusPush.php`
- Modify: `app/Services/Push/PushSender.php` (its private `message()` moves to `PushMessage`)
- Test: `tests/Feature/Push/OrderPushTest.php`

**Interfaces:**
- Consumes: `FcmClient::isConfigured()`, `FcmClient::send(array $target, array $message): array{ok,message_id,error,unregistered}`, events `OrderCreated($order)` and `OrderStatusChanged($order, $oldStatus, $newStatus)`.
- Produces:
  - `PushMessage::build(string $title, string $body, ?string $imageUrl, ?string $link): array`
  - `CustomerPush::toDevices(iterable $devices, Closure $content, string $link, ?string $image = null): int` where `$content(string $locale): array{0:string,1:string}` returns title and body; returns the number delivered; deletes unregistered tokens; never throws; returns 0 when FCM is not configured.

- [ ] **Step 1: Write the failing tests**

```php
it('pushes to the customer devices when an order is received, in each device language');
// 2 devices (ar, en) → 2 fcm sends; ar title 'استلمنا طلبك', en title 'We got your order'; data.link '/account'

it('pushes for confirmed, shipped, completed, canceled and refunded only');
// PROCESSING and ON_HOLD → Http::assertNothingSent for fcm; each of the five → 1 send

it('sends nothing when the status did not change, the user has no device, or FCM is not configured');

it('never breaks the order when FCM fails, and deletes an unregistered token');
// fcm 500 → admin status update still 200; fakeFcm(unregisteredTokens: ['dead']) → DeviceToken 'dead' gone
```

- [ ] **Step 2:** Run `php artisan test tests/Feature/Push/OrderPushTest.php`. Expected: FAIL.

- [ ] **Step 3: Implement.** Move `message()` to `PushMessage::build`. The listeners follow `StoreMailer`'s timing: deliver after the response in HTTP requests, at once in console. Title includes the order number, body as below (`#{id}`):

| Key | Title ar / en | Body ar / en |
|---|---|---|
| created | استلمنا طلبك / We got your order | طلبك #{id} وصلنا وهنأكده قريب. / Order #{id} is with us and will be confirmed soon. |
| CONFIRMED | تم تأكيد طلبك / Order confirmed | طلبك #{id} اتأكد وبنجهزه. / Order #{id} is confirmed and being prepared. |
| SHIPPED | طلبك اتشحن / Order shipped | طلبك #{id} في الطريق ليك. / Order #{id} is on its way. |
| COMPLETED | طلبك وصل / Order delivered | طلبك #{id} اتسلم. / Order #{id} was delivered. |
| CANCELED | تم إلغاء طلبك / Order canceled | طلبك #{id} اتلغى. / Order #{id} was canceled. |
| REFUNDED | تم الاسترداد / Order refunded | تم استرداد قيمة طلبك #{id}. / Order #{id} was refunded. |

- [ ] **Step 4:** Run `php artisan test tests/Feature/Push`. Expected: PASS, including the existing admin push tests.
- [ ] **Step 5:** Commit `Send app users a push when their order is received and as it moves` and push.

---

### Task 2: Requesting a stock alert (safsafah-laravel)

**Files:**
- Create: `database/migrations/2026_12_24_000001_create_stock_alerts_table.php`, `app/Models/StockAlert.php`, `app/Services/StockAlertService.php`, `app/Http/Requests/StockAlertRequest.php`, `app/Http/Controllers/StockAlertController.php`
- Modify: `routes/website.php`, `routes/app.php`, `app/Providers/AppServiceProvider.php` (limiter), `app/Services/AccountDeletionService.php`, `lang/*` messages
- Test: `tests/Feature/Product/StockAlertTest.php`

**Interfaces:**
- Produces:
  - Table `stock_alerts`: `product_id` (cascade), `user_id` null (cascade), `email` null, `mobile` null, `device_token` text null, `locale` string(2) default `ar`, `notified_at` null, `contacted_at` null, timestamps; index `(product_id, notified_at)`.
  - `POST /api/products/{product}/stock-alert` and `POST /api/app/products/{product}/stock-alert`, numeric id, optional Sanctum user, body `{email?, mobile?, deviceToken?}`, language from `Accept-Language`. Success `201 {"data":{"subscribed":true}}`. Validation failures are 422 with `errors.email`, `errors.mobile` or `errors.product`.
  - `StockAlertService::subscribe(Product $product, ?User $user, array $data, string $locale): StockAlert`

- [ ] **Step 1: Write the failing tests**

```php
it('lets a guest ask with an email on an unavailable product');          // 201, row, email lowercased and trimmed
it('uses the account email for a signed-in user');                        // empty body → 201
it('asks a signed-in user with a placeholder email and no device for an email'); // 422 errors.email
it('accepts that user when the account has a registered device');          // 201
it('normalises the mobile');                        // '+20 ١٠١٢٣٤٥٦٧٨' style input → '01012345678'
it('rejects a bad email or mobile, a guest with no email, and an available product'); // 422 each
it('keeps one waiting request per person per product');  // twice → 201, 201, count 1; new mobile updates the row
it('gives the same reply whether or not the email has an account');
it('throttles repeated requests');                       // 11th in a minute → 429
it('deletes the requests with the account');             // by user_id and by the account email
```

- [ ] **Step 2:** Run `php artisan test tests/Feature/Product/StockAlertTest.php`. Expected: FAIL.
- [ ] **Step 3: Implement.** Limiter `stock-alerts`: 10/minute and 30/hour per IP. Treat an authenticated `Admin` as a guest. A submitted email is used only when the account's is not deliverable (`EmailAddress::isDeliverable`). `mobile` goes through `EgyptianMobile::normalize`.
- [ ] **Step 4:** Run the file again. Expected: PASS.
- [ ] **Step 5:** Commit `Let shoppers ask to be told when a product is back` and push.

---

### Task 3: Sending the alerts (safsafah-laravel)

**Files:**
- Create: `app/Services/StockAlertSender.php`, `app/Console/Commands/SendStockAlerts.php`, `app/Mail/BackInStockMail.php`, `resources/views/emails/back-in-stock.blade.php`
- Modify: `routes/console.php`
- Test: `tests/Feature/Product/SendStockAlertsTest.php`

**Interfaces:**
- Consumes: `CustomerPush::toDevices` (Task 1), `StockAlert` (Task 2).
- Produces: `StockAlertSender::sendDue(int $limit = 100): int`; command `stock-alerts:send`, scheduled `everyFiveMinutes()->withoutOverlapping()`.

- [ ] **Step 1: Write the failing tests**

```php
it('emails and pushes once when the product is available again');   // run twice → 1 mail, 1 push, notified_at set
it('sends nothing while the product is still unavailable');         // including switched on then off before the run
it('writes the email in the shopper language with a link to the product'); // {frontend_url}/{locale}/product/{slug}
it('pushes to the saved device token and to the account devices, each token once'); // data.link '/products/{slug}'
it('leaves mobile-only and contacted requests alone');
it('keeps the request waiting when both email and push fail');      // Mail throws, fcm 500 → notified_at null
it('is not starved by unreachable requests');                        // 3 mobile-only + 1 email, limit 1 → email sent
```

- [ ] **Step 2:** Run `php artisan test tests/Feature/Product/SendStockAlertsTest.php`. Expected: FAIL.
- [ ] **Step 3: Implement.** Query only reachable, uncontacted, unnotified requests. Claim each with a conditional update of `notified_at` before sending; reset it to null if nothing was delivered. Send mail directly with `Mail::to()->send()` in try/catch (`StoreMailer` hides failures). Frontend URL: `config('mail.store.frontend_url')`. Subject `{name} رجع متوفر — صفصافة` / `{name} is back in stock — Safsafah`. Push title `رجع متوفر` / `Back in stock`, body the product name, image `$product->image_url`.
- [ ] **Step 4:** Run `php artisan test`. Expected: PASS.
- [ ] **Step 5:** Commit `Tell people when the product they asked for is back` and push.

---

### Task 4: Admin API (safsafah-laravel)

**Files:**
- Create: `app/Http/Controllers/Admin/StockAlertController.php`
- Modify: `routes/admin.php`
- Test: `tests/Feature/Admin/StockAlertAdminTest.php`

**Interfaces:**
- Produces (under `/api/admin`, `is_admin`):
  - `GET stock-alerts?page=` → paginated `{data:[{product:{id,name_ar,name_en,image,is_available}, waiting_count, total_count, last_requested_at}], meta}`, most waiting first. Waiting means not notified and not contacted.
  - `GET stock-alerts/{product}` → `{data:[{id,customer_name,email,mobile,status,created_at,notified_at,contacted_at}]}`, `status` = `waiting|notified|contacted` (contacted wins).
  - `PATCH stock-alerts/{alert}/contacted` → the updated row.

- [ ] **Step 1:** Write tests `it ranks products by people waiting`, `it lists a product requests with status`, `it marks one contacted`, `it rejects non-admins` (401 and 403).
- [ ] **Step 2:** Run the file. Expected: FAIL.
- [ ] **Step 3:** Implement with one grouped query for the list (no per-product queries).
- [ ] **Step 4:** Run the file. Expected: PASS.
- [ ] **Step 5:** Commit `Add the waiting-for-stock admin API` and push.

---

### Task 5: Website button (safsafah-react-frontend)

**Files:**
- Create: `lib/stock-alert.ts`, `lib/api/services/stock-alerts.service.ts`, `app/[locale]/product/[slug]/_components/StockAlertButton.tsx`
- Modify: `_components/AddToCartControls.tsx`, `_components/StickyATCBar.tsx`, `locales/{ar,en}/productUi.json`, `app/[locale]/privacy-policy/page.tsx`
- Test: `tests/stock-alert.test.mjs`

**Interfaces:**
- Consumes: the Task 2 endpoint.
- Produces: `stockAlertBody(input: {email?: string; mobile?: string}): {email?: string; mobile?: string}` (trims, lowercases email, drops empty fields); `requestStockAlert(productId: number, body): Promise<void>`.

- [ ] **Step 1:** Test `stockAlertBody`: `{email:' A@B.com ', mobile:''}` → `{email:'a@b.com'}`; `{}` → `{}`.
- [ ] **Step 2:** Run `node --test tests/stock-alert.test.mjs`. Expected: FAIL.
- [ ] **Step 3: Implement.** When `inStock === false`, `StockAlertButton` replaces add-to-cart. Guest: email (required) and optional mobile, then submit. Signed in: one tap; if the API answers 422 `errors.email`, show the email field. Show the API's field errors under the fields; disable while sending; then show the confirmation. The sticky bar's button scrolls to this form. Privacy page: one sentence in both languages that we keep the email and optional mobile to tell the shopper a product is back.
- [ ] **Step 4:** Run `npm test && npm run build`. Expected: PASS. Then open an unavailable product in `/ar` and `/en` at phone width against a local API and submit once.
- [ ] **Step 5:** Commit `Add "notify me when available" to unavailable products` and push.

---

### Task 6: Admin page (safsafah-admin)

**Files:**
- Create: `src/services/stockAlertService.ts`, `src/pages/StockAlerts/index.tsx`, `src/pages/StockAlerts/ProductRequests.tsx`
- Modify: `src/App.tsx`, `src/components/Layout/AdminSidebar.tsx`

**Interfaces:** Consumes the Task 4 responses. Routes `/stock-alerts` and `/stock-alerts/:productId`, sidebar entry `طلبات التوفر` beside `متابعة النهارده`.

- [ ] **Step 1:** Add the service with types matching Task 4 exactly.
- [ ] **Step 2:** List page: picture, name, availability, waiting and total counts, last request. Detail page: the rows, a `https://wa.me/2{mobile}` link when there is a mobile, and a `تم التواصل` button.
- [ ] **Step 3:** Run `npm run build && npm run lint`. Expected: no new errors.
- [ ] **Step 4:** Commit `Show who is waiting for a product` and push.

---

### Task 7: Android (safsafah kotlin app)

**Files:**
- Create: `app/src/main/java/com/example/feature/product/data/remote/StockAlertApi.kt`, `.../feature/product/presentation/StockAlertSheet.kt`
- Modify: `core/network/ApiClient.kt`, `feature/product/presentation/ProductScreens.kt` and its view model, `core/push/PushRegistrar.kt`, `core/push/PushNotifications.kt`
- Test: `app/src/test/java/com/example/StockAlertTest.kt`

**Interfaces:**
- Consumes: Task 2 endpoint.
- Produces: `StockAlertApi.request(@Path("id") id: Int, @Body body: StockAlertDto): Response<Unit>` at `products/{id}/stock-alert`; `StockAlertDto(email: String?, mobile: String?, deviceToken: String?)`; `PushRegistrar.currentToken: String?`.

- [ ] **Step 1:** Test that the DTO serialises to `{"email":...,"deviceToken":...}` without null fields, and that a 422 with `errors.email` maps to "ask for email".
- [ ] **Step 2:** Run `./gradlew testDebugUnitTest`. Expected: FAIL.
- [ ] **Step 3: Implement.** For an unavailable product the bottom button becomes `أبلغني عند التوفر`, same behaviour as the website: signed in is one tap, guests get the sheet. Send `currentToken`. Rename the notification channel to `الطلبات والعروض` / `Orders and offers` (same id `safsafah_offers`).
- [ ] **Step 4:** Run `./gradlew testDebugUnitTest assemblePreview`. Expected: BUILD SUCCESSFUL.
- [ ] **Step 5:** Commit `Add "notify me when available"` and push.

---

### Task 8: iOS (safsafah-ios)

Read its `CLAUDE.md` and `docs/ARCHITECTURE.md` first.

**Files:**
- Create: `Core/Sources/SafsafahCore/Features/Catalog/StockAlertFlow.swift`, `App/Features/Product/StockAlertSheet.swift`
- Modify: `Core/Sources/SafsafahCore/Networking/Endpoints.swift`, `Core/Sources/SafsafahCore/Testing/FakeServer.swift`, `App/Features/Product/ProductCartBar.swift`
- Test: `Core/Tests/SafsafahCoreTests/StockAlertTests.swift`

**Interfaces:**
- Produces: `APIClient.requestStockAlert(productId: Int, email: String?, mobile: String?) async throws`; a `StockAlertFlow` with a `state` of `idle | needsEmail | sending | done | failed(String)`, against a protocol in `Repositories/Services.swift`.

- [ ] **Step 1:** Tests: signed-in success → `done`; 422 email → `needsEmail`; guest with empty email sends nothing.
- [ ] **Step 2:** Run `scripts/check.sh`. Expected: FAIL.
- [ ] **Step 3:** Implement the flow and the sheet; add the fake server answer. No device token: iOS push waits for the Apple developer account.
- [ ] **Step 4:** Run `scripts/ci.sh "Add \"notify me when available\""` (checks, commits, pushes, waits for CI). Expected: CI green.

---

### Task 9: Release checks (production)

- [ ] **Step 1:** Ask the owner to confirm on the server: `php artisan migrate --force` ran, `FIREBASE_CREDENTIALS` is set, and cron runs `php artisan schedule:run` every minute.
- [ ] **Step 2:** Send one push from the admin to the owner's own account. Expected: it arrives on the Android phone.
- [ ] **Step 3:** With the owner's agreement, on a product the owner picks: request an alert, switch it available, and confirm the email and push arrive; then restore its availability.

## Out of this plan

iOS push (needs Firebase, an APNs key and a paid Apple developer account).

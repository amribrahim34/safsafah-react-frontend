# Back-in-stock alerts and order push notifications

Date: 2026-12-24. Status: approved.

## Why

301 of 726 products were unavailable on 2026-12-24. Shoppers who want one have no way to hear when it
returns. Separately, app users get no notification about their own orders.

## Goals

1. An unavailable product offers "Notify me when available" (أبلغني عند التوفر) on the website,
   Android and iOS.
2. When the product becomes available, each requester is told once, by email and/or push.
3. The admin shows which products people are waiting for, and who has been told.
4. Signed-in app users get a push when their order is received and when its status changes.

## Not now

- CRM integration. Requests stay in their own list.
- Automatic WhatsApp or SMS.
- A notify button on product cards (product page only).
- Order pushes for guests.

## Approaches

| Way of reaching the customer | Trade-off |
|---|---|
| Mobile number, staff send WhatsApp | Reaches the most people, manual work |
| WhatsApp Business API | Automatic, needs Meta approval and costs per message |
| Email and push | Automatic and free, misses people with neither |

Chosen: email and push. An optional mobile number is stored so staff can message by hand.

## The request

- **Signed in:** one tap. The account email is used if it is a real one, and push goes to the account's devices.
  An account without a real email is not asked for one and gets no email.
- **Guest:** enters an email. In the app, the device token is saved too, so push also works.
- **Mobile number:** optional, Egyptian format, for manual WhatsApp only.
- One waiting request per product per person. Asking again succeeds without adding a row.
- The button then reads "We'll let you know" (هنبلغك أول ما يتوفر).
- The public endpoint is rate limited. Its reply never says whether an email has an account.
- Deleting an account deletes its requests. The privacy policy mentions what is stored.

## Sending

- A scheduled command runs every 5 minutes and handles waiting requests whose product is available.
  It covers every way availability can change (admin, MCP, import) without hooks in each.
  A product switched off again before the run sends nothing.
- Each request is claimed before sending and tried once. A failed send is not retried.
- Email is in the shopper's language, with the product picture and a link to the page.
  Push opens the product in the app.
- A request with only a mobile number stays marked for manual contact.

## Admin

A "Waiting for stock" page (طلبات التوفر):

- Products ranked by number of people waiting.
- Per product: email, mobile with a WhatsApp link, date, and status (waiting, notified, contacted).
- A "contacted" button for manual follow-up.

## Order push notifications

- Events: order received, confirmed, shipped, delivered, canceled, refunded. These match the emails
  sent today. Processing and on hold stay internal.
- Sent to the devices of the order's user, in each device's language. Tapping opens the account page.
- A push failure never affects the order.
- Automatic pushes are not added to the admin's manual send log.

## Platforms

- **Android:** registration, permission and tap links already exist. Needs the button.
  The notification channel name should cover order updates as well as offers.
- **iOS:** needs the button now. Push needs Firebase, Apple's push key and a paid Apple developer
  account. Until then iOS users get email only.
- **Production server:** needs the Firebase service account key (`FIREBASE_CREDENTIALS`) and the
  scheduler running. Both are to be checked before release.

## Order of work

1. Backend: order pushes. This gives value on Android with no app release.
2. Backend: requests, endpoints, sending, admin API.
3. Website and admin.
4. Android, then iOS.
5. iOS push, once the Apple account exists.

## Left to the builder

Table and endpoint names, email layout, wording beyond the texts above, and tests.

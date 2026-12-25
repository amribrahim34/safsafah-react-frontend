# Google Tag Manager setup (GTM-PNDN4S2Z)

The site code only pushes events to `window.dataLayer` (see `lib/analytics.ts`).
Every tag (GA4, Google Ads, Meta Pixel, TikTok Pixel) lives in GTM, in the container
file `safsafah-gtm-container.json` next to this README.

## Events the site pushes

| dataLayer event | When | GA4 | TikTok | Meta |
|---|---|---|---|---|
| `gtm.js` (All Pages) | first page load | page_view (Google tag) | PageView | PageView |
| `virtual_page_view` | client-side route change | (enhanced measurement) | PageView | PageView |
| `view_item` | product page, landing pages | view_item | ViewContent | ViewContent |
| `add_to_cart` | any add to cart | add_to_cart | AddToCart | AddToCart |
| `add_to_wishlist` | wishlist add | add_to_wishlist | AddToWishlist | AddToWishlist |
| `view_cart` | cart page | view_cart | – | – |
| `begin_checkout` | checkout page opens, first typing in the landing form, quick order opens | begin_checkout | InitiateCheckout | InitiateCheckout |
| `add_shipping_info` | valid delivery details submitted | add_shipping_info | – | – |
| `add_payment_info` | checkout submitted (cod / card / wallet) | add_payment_info | AddPaymentInfo | AddPaymentInfo |
| `purchase` | order placed (once per order id) | purchase | Purchase | Purchase |
| `sign_up` | account created (email or Google) | sign_up | CompleteRegistration | CompleteRegistration |
| `login` | Google sign-in of an existing account | login | – | – |
| `search` | header search | search | Search | Search |
| `generate_lead` | gift wheel email win | generate_lead | SubmitForm | Lead |
| `gift_wheel_spin` | gift wheel spin | gift_wheel_spin | – | – |

Ecommerce events carry `ecommerce.currency` (`EGP`), `ecommerce.value` and
`ecommerce.items[]` (`item_id` in Google Merchant feed format: SKU, or `P<product id>`).
Pixels use `item_id` as the content id. `purchase` also has `ecommerce.transaction_id`,
used as the deduplication event id (`order_<id>`), and, next to `ecommerce`, `user_data`
(`phone_number` in E.164, `first_name`) from the order form for ad platform matching. The
container file does not read `user_data` yet.

`virtual_page_view` carries `page_path`, `page_location` and `page_title`.

## The published container differs from this file

Checked 2026-12-22 (published version 5): the Meta tag in GTM is the Facebook Pixel gallery
template with "Use GA4 ecommerce" on, not the `Meta - Events` tag in this file. In that mode the
template reads top-level `value` / `currency` (gtag-style), not `ecommerce.value`, so every Meta
`Purchase` is sent without value or currency. To fix it in GTM:

1. **Variables** → New → Custom JavaScript, named `JS - Meta ecommerce properties` (use the
   container's own names for the `ecommerce.*` data layer variables):

   ```js
   function () {
     var names = /^(view_item|add_to_cart|add_to_wishlist|begin_checkout|add_payment_info|purchase)$/;
     var value = Number({{DLV - ecommerce.value}});
     if (!names.test({{Event}}) || !(value > 0)) { return undefined; }
     var items = {{DLV - ecommerce.items}} || [];
     var ids = [];
     for (var i = 0; i < items.length; i++) { ids.push(String(items[i].item_id)); }
     var props = { value: value, currency: {{DLV - ecommerce.currency}} || 'EGP', content_ids: ids, content_type: 'product' };
     var orderId = {{DLV - ecommerce.transaction_id}};
     if ({{Event}} === 'purchase' && orderId) { props.order_id = String(orderId); }
     return props;
   }
   ```

2. Open the Meta pixel tag → **Object Properties** → **Load Properties From Variable** → pick it.
3. **Preview**, check `Purchase` in Meta Events Manager → Test events, then **Publish**.

## Import (about 5 minutes)

1. tagmanager.google.com → container **GTM-PNDN4S2Z** → **Admin** → **Import Container**.
2. Choose `safsafah-gtm-container.json`, workspace **Existing → Default Workspace**,
   option **Merge → Rename conflicting tags, triggers and variables**. Confirm.
3. **Variables** → open `Const - Meta Pixel ID` and put the Meta Pixel ID
   (the value of `NEXT_PUBLIC_FB_PIXEL_ID` on the server). Until then the Meta tags do nothing.
   The TikTok (DCE8B53C77UAC0I9EBE0), GA4 (G-XPJ4C7758M) and Google Ads (AW-18167280131) IDs are already filled in.
4. Optional: **Tags** → `Google Ads - Purchase conversion` is paused. Put the conversion
   label from Google Ads (Goals → Conversions → your purchase action → Tag setup → Use GTM) and unpause it.
5. If the container already had its own GA4 / TikTok / Meta tags, pause or delete them so nothing counts twice.
6. **Preview**: open safsafah.com, view a product, add to cart, check out. In Tag Assistant
   each event should fire `GA4 - Shopper events`, `TikTok - Events` and `Meta - Events`.
   TikTok Events Manager → Test events, and Meta Events Manager → Test events, should show them.
7. **Submit** → Publish.

Publish the container **before** deploying this frontend version: the code no longer loads
GA4, Meta or TikTok directly.

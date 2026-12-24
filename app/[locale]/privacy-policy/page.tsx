import React from "react";
import type { Metadata } from "next";
import { getSettingsServer } from '@/lib/api/server';
import { buildAlternates, INDEX_ROBOTS } from '@/lib/seo';
import { dirFor, ogLocaleFor } from '@/lib/locale-codes';
import { getFixedT } from '@/lib/i18n-helpers';

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const lang = locale === 'en' ? 'en' : 'ar';
  const isAr = lang === 'ar';
  const t = getFixedT(lang, 'common');
  const title = isAr ? 'سياسة الخصوصية' : 'Privacy Policy';
  const description = isAr
    ? 'تعرّفي على البيانات التي تجمعها صفصافة وكيف نستخدمها ونحميها، بما في ذلك تسجيل الدخول بحساب جوجل.'
    : 'Learn what data Safsafah collects, how we use and protect it, including sign-in with Google.';

  return {
    title,
    description,
    alternates: buildAlternates(lang, '/privacy-policy'),
    robots: INDEX_ROBOTS,
    openGraph: {
      type: 'website',
      title,
      description,
      url: `${BASE_URL}/${lang}/privacy-policy`,
      siteName: t('refundpolicyPage.siteName'),
      locale: ogLocaleFor(isAr),
    },
  };
}

// ---- Privacy Policy Page (Server Component for 100% SSR language fidelity) ----
export default async function PrivacyPolicy({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = locale === 'en' ? 'en' : 'ar';
  const dir = dirFor(lang === 'ar');

  const siteSettings = await getSettingsServer();

  const updated = new Date('2026-12-24').toLocaleDateString(
    lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB',
    { day: '2-digit', month: 'short', year: 'numeric' }
  );

  const CONTACT = {
    email: siteSettings?.email || '—',
    phone: siteSettings?.mobile || '—',
    hoursEN: 'Sunday–Thursday, 10:00–18:00',
    hoursAR: 'الأحد–الخميس، 10 صباحًا – 6 مساءً',
  };

  const copy = {
    en: {
      title: "Privacy Policy",
      introTitle: "Your privacy matters to us.",
      introBody:
        "This policy explains what information Safsafah (safsafah.com) collects when you browse, sign in or order, how we use it, who we share it with, and the choices you have.",
      lastUpdated: "Last updated:",
      sections: [
        {
          id: "collect",
          h: "1. Information We Collect",
          p: ["We only collect what we need to run the store and deliver your orders:"],
          bullets: [
            "Account details: your name, mobile number, email address and password (stored encrypted).",
            "Order details: delivery address, governorate, items ordered, order notes and order history.",
            "Sign in with Google: if you choose it, Google shares your name, email address and Google account ID with us. We never receive your Google password.",
            "Activity on the site: pages viewed, products added to cart or wishlist, searches, skin quiz answers and gift wheel spins.",
            "Technical data: IP address, device and browser type, and cookies (see section 4).",
          ],
        },
        {
          id: "use",
          h: "2. How We Use Your Information",
          bullets: [
            "To create and secure your account and let you sign in, including with Google.",
            "To process, confirm, ship and support your orders.",
            "To tell you a product is back, when you ask: we keep your email, your mobile number if you give it, and in the app your device's notification token.",
            "To send you order confirmations, order status updates and account emails. We only email real addresses you give us.",
            "To recommend products, run offers such as the gift wheel, and prevent abuse and fraud.",
            "To measure and improve our website and advertising.",
          ],
        },
        {
          id: "google",
          h: "3. Sign in with Google",
          p: [
            "When you use \"Continue with Google\", we use Google's sign-in service to confirm your identity. We receive only your basic profile (name, email address and account ID) and use it solely to create or sign in to your Safsafah account. We do not access your Gmail, contacts, files or any other Google data, and we do not sell or share this information with anyone.",
            "Our use of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements. You can remove Safsafah's access at any time from your Google Account settings (Security > Third-party apps & services).",
          ],
        },
        {
          id: "cookies",
          h: "4. Cookies, Analytics and Advertising",
          p: [
            "We use cookies and similar technologies through Google Tag Manager to understand how the site is used and to measure our ads. These tools may include Google Analytics, Google Ads, Meta (Facebook) Pixel and Conversions API, TikTok Pixel and PostHog. They may receive events such as page views, products viewed, items added to cart and completed purchases.",
            "You can block or delete cookies in your browser settings. Some parts of the site, such as the cart and sign-in, need cookies to work.",
          ],
        },
        {
          id: "share",
          h: "5. Sharing Your Information",
          p: ["We do not sell your personal information. We share it only with:"],
          bullets: [
            "Shipping and delivery partners, who receive your name, phone number and address to deliver your order.",
            "Payment providers, when you pay online. We do not store your card details.",
            "Service providers that host our website, send our emails and provide the analytics and advertising tools above.",
            "Authorities, when the law requires it.",
          ],
        },
        {
          id: "retention",
          h: "6. Keeping and Protecting Your Data",
          p: [
            "We keep your data while your account is active and as long as needed for orders, accounting and legal obligations. Section 7 explains what stays after you delete your account. We use encrypted connections (HTTPS), encrypted passwords and restricted access to protect it.",
          ],
        },
        {
          id: "rights",
          h: "7. Your Choices and Rights",
          bullets: [
            "View and update your account details from My Account.",
            "Delete your account yourself from My Account (see section 8), or ask us to.",
            "Ask us for a copy of your data, or to correct it, by contacting us.",
            "Stop marketing messages at any time. Order emails continue while you have active orders.",
          ],
        },
        {
          id: "delete-account",
          h: "8. Deleting Your Account",
          p: [
            "Sign in, open My Account and choose \"Delete my account\", or contact us and we will do it for you. It cannot be undone. Collaborator accounts are closed by our team.",
          ],
          bullets: [
            "Deleted: your email address, mobile number, password, Google sign-in link, saved addresses not used by an order, cart, favourites, beauty profile, points, rewards and app notification registration.",
            "Kept: your name, your orders with the delivery address and phone number on them, accounting records and any product reviews under your name. We need them to handle questions, returns and legal obligations.",
            "Messages you sent through the contact form and data already held by the analytics and advertising tools in section 4 are not removed automatically. Contact us to ask about them.",
          ],
        },
        {
          id: "children",
          h: "9. Children",
          p: ["Safsafah is not intended for children under 16, and we do not knowingly collect their data."],
        },
        {
          id: "changes",
          h: "10. Changes to This Policy",
          p: ["We may update this policy from time to time. The date at the top shows when it was last changed."],
        },
        {
          id: "contact",
          h: "11. Contact Us",
          p: [
            "For any privacy question or request, contact us:",
            `Email: ${CONTACT.email}`,
            `Phone/WhatsApp: ${CONTACT.phone}`,
            `Working hours: ${CONTACT.hoursEN}`,
          ],
        },
      ],
    },
    ar: {
      title: "سياسة الخصوصية",
      introTitle: "خصوصيتكِ تهمنا.",
      introBody:
        "توضح هذه السياسة البيانات التي تجمعها صفصافة (safsafah.com) عند التصفح أو تسجيل الدخول أو الطلب، وكيف نستخدمها، ومع من نشاركها، والخيارات المتاحة لكِ.",
      lastUpdated: "آخر تحديث:",
      sections: [
        {
          id: "collect",
          h: "1. البيانات التي نجمعها",
          p: ["نجمع فقط ما نحتاجه لتشغيل المتجر وتوصيل طلباتكِ:"],
          bullets: [
            "بيانات الحساب: الاسم ورقم الموبايل والبريد الإلكتروني وكلمة المرور (محفوظة بشكل مشفّر).",
            "بيانات الطلب: عنوان التوصيل والمحافظة والمنتجات المطلوبة والملاحظات وسجل الطلبات.",
            "تسجيل الدخول بجوجل: عند اختياركِ له، تشارك جوجل معنا اسمكِ وبريدكِ الإلكتروني ومعرّف حساب جوجل. لا نستلم كلمة مرور جوجل أبدًا.",
            "نشاطكِ على الموقع: الصفحات التي تزورينها والمنتجات المضافة للسلة أو المفضلة وعمليات البحث وإجابات اختبار البشرة ولفّات عجلة الهدايا.",
            "بيانات تقنية: عنوان IP ونوع الجهاز والمتصفح وملفات تعريف الارتباط (انظري البند 4).",
          ],
        },
        {
          id: "use",
          h: "2. كيف نستخدم بياناتكِ",
          bullets: [
            "لإنشاء حسابكِ وحمايته وتمكينكِ من تسجيل الدخول، بما في ذلك بحساب جوجل.",
            "لتنفيذ طلباتكِ وتأكيدها وشحنها وخدمتكِ بخصوصها.",
            "لإبلاغكِ بتوفر منتج طلبتِ ذلك له: نحتفظ ببريدكِ الإلكتروني، ورقم موبايلكِ إن كتبتِه، ورمز إشعارات جهازكِ في التطبيق.",
            "لإرسال تأكيد الطلب وتحديثات حالته ورسائل الحساب على بريدكِ الإلكتروني الحقيقي فقط.",
            "لترشيح المنتجات وتشغيل العروض مثل عجلة الهدايا ومنع إساءة الاستخدام والاحتيال.",
            "لقياس أداء الموقع والإعلانات وتحسينهما.",
          ],
        },
        {
          id: "google",
          h: "3. تسجيل الدخول بحساب جوجل",
          p: [
            "عند استخدام \"المتابعة بحساب جوجل\" نستخدم خدمة تسجيل الدخول من جوجل للتحقق من هويتكِ. نستلم فقط بياناتكِ الأساسية (الاسم والبريد الإلكتروني ومعرّف الحساب) ونستخدمها فقط لإنشاء حسابكِ في صفصافة أو تسجيل دخولكِ إليه. لا نصل إلى Gmail أو جهات الاتصال أو الملفات أو أي بيانات أخرى في جوجل، ولا نبيع هذه البيانات أو نشاركها مع أحد.",
            "يلتزم استخدامنا للبيانات التي نستلمها من واجهات جوجل بسياسة بيانات المستخدمين لخدمات Google API، بما في ذلك متطلبات الاستخدام المحدود (Limited Use). يمكنكِ إلغاء وصول صفصافة في أي وقت من إعدادات حساب جوجل (الأمان > التطبيقات والخدمات التابعة لجهات خارجية).",
          ],
        },
        {
          id: "cookies",
          h: "4. ملفات تعريف الارتباط والتحليلات والإعلانات",
          p: [
            "نستخدم ملفات تعريف الارتباط وتقنيات مشابهة عبر Google Tag Manager لفهم استخدام الموقع وقياس الإعلانات. قد تشمل هذه الأدوات Google Analytics وGoogle Ads وMeta (Facebook) Pixel وConversions API وTikTok Pixel وPostHog، وقد تستقبل أحداثًا مثل مشاهدة الصفحات والمنتجات والإضافة للسلة وإتمام الشراء.",
            "يمكنكِ حظر ملفات تعريف الارتباط أو حذفها من إعدادات المتصفح. بعض أجزاء الموقع مثل السلة وتسجيل الدخول تحتاجها لتعمل.",
          ],
        },
        {
          id: "share",
          h: "5. مشاركة بياناتكِ",
          p: ["لا نبيع بياناتكِ الشخصية. نشاركها فقط مع:"],
          bullets: [
            "شركات الشحن والتوصيل، وتستلم الاسم ورقم الموبايل والعنوان لتوصيل الطلب.",
            "مزوّدي الدفع عند الدفع الإلكتروني. لا نحتفظ ببيانات بطاقتكِ.",
            "مزوّدي الخدمات الذين يستضيفون الموقع ويرسلون رسائلنا ويقدّمون أدوات التحليل والإعلان المذكورة أعلاه.",
            "الجهات الرسمية عندما يلزمنا القانون بذلك.",
          ],
        },
        {
          id: "retention",
          h: "6. الاحتفاظ بالبيانات وحمايتها",
          p: [
            "نحتفظ ببياناتكِ طالما حسابكِ نشط، وللمدة اللازمة للطلبات والحسابات والالتزامات القانونية. يوضّح البند 8 ما يبقى بعد حذف الحساب. نحميها باتصال مشفّر (HTTPS) وكلمات مرور مشفّرة وصلاحيات وصول محدودة.",
          ],
        },
        {
          id: "rights",
          h: "7. خياراتكِ وحقوقكِ",
          bullets: [
            "عرض بيانات حسابكِ وتعديلها من صفحة حسابي.",
            "حذف حسابكِ بنفسكِ من صفحة حسابي (انظري البند 8)، أو طلب ذلك منا.",
            "طلب نسخة من بياناتكِ أو تصحيحها بالتواصل معنا.",
            "إيقاف الرسائل التسويقية في أي وقت. رسائل الطلبات تستمر طالما لديكِ طلبات قائمة.",
          ],
        },
        {
          id: "delete-account",
          h: "8. حذف حسابكِ",
          p: [
            "سجّلي الدخول وافتحي صفحة حسابي واختاري \"احذف حسابي\"، أو تواصلي معنا لنحذفه لكِ. لا يمكن التراجع عن الحذف. حسابات المتعاونين يغلقها فريقنا.",
          ],
          bullets: [
            "يُحذف: البريد الإلكتروني ورقم الموبايل وكلمة المرور وربط حساب جوجل والعناوين المحفوظة غير المستخدمة في طلب، والسلة والمفضلة وملف البشرة والنقاط والمكافآت وتسجيل إشعارات التطبيق.",
            "يبقى: اسمكِ وطلباتكِ مع عنوان التوصيل ورقم الموبايل المسجّلين عليها، وسجلات الحسابات، وأي تقييمات للمنتجات باسمكِ. نحتاجها للاستفسارات والمرتجعات والالتزامات القانونية.",
            "الرسائل المرسلة من نموذج التواصل والبيانات الموجودة لدى أدوات التحليل والإعلان المذكورة في البند 4 لا تُحذف تلقائيًا. تواصلي معنا بخصوصها.",
          ],
        },
        {
          id: "children",
          h: "9. الأطفال",
          p: ["موقع صفصافة غير موجّه للأطفال دون 16 عامًا، ولا نجمع بياناتهم عن قصد."],
        },
        {
          id: "changes",
          h: "10. التعديلات على هذه السياسة",
          p: ["قد نحدّث هذه السياسة من وقت لآخر، ويوضّح التاريخ أعلى الصفحة آخر تعديل."],
        },
        {
          id: "contact",
          h: "11. تواصلي معنا",
          p: [
            "لأي سؤال أو طلب يخص الخصوصية، تواصلي معنا:",
            `البريد الإلكتروني: ${CONTACT.email}`,
            `الهاتف/واتساب: ${CONTACT.phone}`,
            `ساعات العمل: ${CONTACT.hoursAR}`,
          ],
        },
      ],
    },
  };

  const c = copy[lang];

  return (
    <div className="min-h-screen bg-white text-neutral-900" dir={dir}>
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Page header */}
        <header className="mb-6">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">{c.title}</h1>
          <div className="text-sm text-neutral-600 mt-1">
            {c.lastUpdated} <span className="font-medium text-neutral-900">{updated}</span>
          </div>
        </header>

        {/* Intro card (no border, soft background) */}
        <section className="rounded-3xl p-5 md:p-6 bg-neutral-50 mb-6 shadow-sm">
          <h2 className="text-lg md:text-xl font-extrabold">{c.introTitle}</h2>
          <p className="text-neutral-700 mt-2 leading-relaxed">{c.introBody}</p>
        </section>

        {/* Sections (no borders, clean spacing) */}
        <div className="space-y-5">
          {c.sections.map((s) => (
            <article key={s.id} id={s.id} className="rounded-3xl p-5 md:p-6 bg-white shadow-sm">
              <h3 className="text-base md:text-lg font-extrabold mb-2">{s.h}</h3>
              {s.p?.map((para, idx) => (
                <p key={idx} className="text-neutral-700 leading-relaxed mt-2">
                  {para}
                </p>
              ))}
              {s.bullets && s.bullets.length > 0 && (
                <ul className="list-disc ms-5 text-neutral-700 leading-relaxed mt-3 space-y-1">
                  {s.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}

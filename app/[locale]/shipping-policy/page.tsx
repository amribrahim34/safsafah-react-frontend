import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getSettingsServer } from '@/lib/api/server';
import { buildAlternates, INDEX_ROBOTS } from '@/lib/seo';
import { dirFor, ogLocaleFor } from '@/lib/locale-codes';

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const lang = locale === 'en' ? 'en' : 'ar';
  const isAr = lang === 'ar';
  const title = isAr ? 'سياسة الشحن' : 'Shipping Policy';
  const description = isAr
    ? 'تعرفي على مناطق التوصيل ومواعيده وتكلفة الشحن في صفصافة. نوصل لكل أنحاء مصر خلال 3 إلى 7 أيام.'
    : 'Delivery areas, times and shipping costs at Safsafah. We deliver across Egypt in 3 to 7 days.';

  return {
    title,
    description,
    alternates: buildAlternates(lang, '/shipping-policy'),
    robots: INDEX_ROBOTS,
    openGraph: {
      type: 'website',
      title,
      description,
      url: `${BASE_URL}/${lang}/shipping-policy`,
      siteName: isAr ? 'Safsafah | صفصافة' : 'Safsafah',
      locale: ogLocaleFor(isAr),
    },
  };
}

// ---- Shipping Policy Page (Server Component for 100% SSR language fidelity) ----
export default async function ShippingPolicy({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = locale === 'en' ? 'en' : 'ar';
  const dir = dirFor(lang === 'ar');

  const siteSettings = await getSettingsServer();

  const updated = new Date('2026-12-06').toLocaleDateString(
    lang === 'ar' ? 'ar-EG' : 'en-GB',
    { day: '2-digit', month: 'short', year: 'numeric' }
  );

  const CONTACT = {
    email: siteSettings?.email || '—',
    phone: siteSettings?.mobile || '—',
  };

  const copy = {
    en: {
      title: "Shipping Policy",
      introTitle: "Thank you for shopping with us.",
      introBody: "Here is how delivery works at Safsafah.",
      lastUpdated: "Last updated:",
      sections: [
        {
          id: "delivery-areas",
          h: "1. Where We Deliver",
          p: [
            "We deliver to addresses inside Egypt only. International shipping is not available.",
          ],
        },
        {
          id: "delivery-time",
          h: "2. Delivery Time",
          p: [
            "Orders are delivered within 3 to 7 days. Delivery time can be longer during sales, holidays or bad weather.",
          ],
        },
        {
          id: "shipping-cost",
          h: "3. Shipping Cost",
          p: [] as string[],
          bullets: [
            "Orders under 2,000 EGP: shipping is 50 EGP.",
            "Orders of 2,000 EGP or more: free shipping.",
          ],
        },
        {
          id: "payment",
          h: "4. Payment on Delivery",
          p: [
            "You can pay Cash on Delivery. Please keep the amount ready when the courier arrives.",
          ],
        },
        {
          id: "receiving",
          h: "5. Receiving Your Order",
          p: [
            "Please check the package when it arrives. If it is damaged or the product is wrong, contact us within 48 hours with photos. See our Refund Policy for the next steps.",
          ],
        },
        {
          id: "contact",
          h: "6. Contact Us",
          p: [
            "If you have any questions about your delivery, please reach out to:",
            `Email: ${CONTACT.email}`,
            `Phone/WhatsApp: ${CONTACT.phone}`,
          ],
        },
      ],
    },
    ar: {
      title: "سياسة الشحن",
      introTitle: "نشكر ثقتكِ في التسوق معنا.",
      introBody: "هنا تعرفين كيف يتم التوصيل في صفصافة.",
      lastUpdated: "آخر تحديث:",
      sections: [
        {
          id: "delivery-areas",
          h: "1. مناطق التوصيل",
          p: [
            "نوصّل داخل مصر فقط. الشحن الدولي غير متاح حاليًا.",
          ],
        },
        {
          id: "delivery-time",
          h: "2. مدة التوصيل",
          p: [
            "يصل طلبكِ خلال 3 إلى 7 أيام. قد تزيد المدة قليلًا في فترات التخفيضات والإجازات أو الظروف الجوية.",
          ],
        },
        {
          id: "shipping-cost",
          h: "3. تكلفة الشحن",
          p: [] as string[],
          bullets: [
            "الطلبات أقل من 2,000 جنيه: الشحن 50 جنيهًا.",
            "الطلبات 2,000 جنيه أو أكثر: شحن مجاني.",
          ],
        },
        {
          id: "payment",
          h: "4. الدفع عند الاستلام",
          p: [
            "يمكنكِ الدفع نقدًا عند الاستلام. يُرجى تجهيز المبلغ عند وصول مندوب الشحن.",
          ],
        },
        {
          id: "receiving",
          h: "5. استلام الطلب",
          p: [
            "يُرجى فحص الطرد عند الاستلام. إذا وصل تالفًا أو كان المنتج خاطئًا، تواصلي معنا خلال 48 ساعة مع الصور. راجعي سياسة الاسترجاع للخطوات التالية.",
          ],
        },
        {
          id: "contact",
          h: "6. تواصلي معنا",
          p: [
            "للاستفسارات حول التوصيل أو الشحن، تواصلي معنا:",
            `البريد الإلكتروني: ${CONTACT.email}`,
            `الهاتف/واتساب: ${CONTACT.phone}`,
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
              {s.id === "receiving" && (
                <p className="mt-3 text-sm">
                  <Link href={`/${lang}/refund-policy`} className="font-semibold text-[#007F75] hover:underline">
                    {lang === 'ar' ? 'عرض سياسة الاسترجاع والاسترداد ←' : 'Read our Return & Refund Policy →'}
                  </Link>
                </p>
              )}
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}

import { permanentRedirect } from 'next/navigation';

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function SkinQuizRedirectPage({ params }: PageProps) {
  const { locale } = await params;
  const lang = locale === 'en' ? 'en' : 'ar';
  permanentRedirect(`/${lang}/quize`);
}

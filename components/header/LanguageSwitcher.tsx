'use client';

import { useEffect, useTransition } from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { getOppositeLocale } from '@/lib/locale-navigation';

interface LanguageSwitcherProps {
  className?: string;
}

export default function LanguageSwitcher({ className = '' }: LanguageSwitcherProps) {
  const params = useParams();
  const locale = params?.locale as string | undefined;
  const lang = (locale === 'en' || locale === 'ar') ? locale : 'ar';
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const oppositeLang = getOppositeLocale(lang);
  const pathWithoutLocale = (pathname || '/').replace(/^\/(ar|en)(?=\/|$)/, '');
  const normalizedPath = pathWithoutLocale === '/' ? '' : pathWithoutLocale;
  const oppositeUrl = `/${oppositeLang}${normalizedPath}`;

  useEffect(() => {
    router.prefetch(oppositeUrl);
  }, [router, oppositeUrl]);

  const handleToggleLang = () => {
    const search = typeof window !== 'undefined' ? window.location.search : '';
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    startTransition(() => {
      router.push(`${oppositeUrl}${search}${hash}`);
    });
  };

  return (
    <button
      onClick={handleToggleLang}
      disabled={isPending}
      className={`text-sm font-semibold px-3 py-1.5 rounded-xl border border-neutral-200 hover:bg-neutral-100 transition-colors whitespace-nowrap ${isPending ? 'opacity-50 cursor-wait' : ''} ${className}`}
    >
      {lang === 'ar' ? 'English' : 'العربية'}
    </button>
  );
}

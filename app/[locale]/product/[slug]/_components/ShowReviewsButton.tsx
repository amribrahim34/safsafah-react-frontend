'use client';
import { getFixedT } from '@/lib/i18n-helpers';

interface ShowReviewsButtonProps {
  lang: string;
  reviewCount: number;
}

export default function ShowReviewsButton({ lang, reviewCount }: ShowReviewsButtonProps) {
  const t = getFixedT(lang, 'productUi');
  if (reviewCount <= 0) return null;
  return (
    <button
      className="text-sm underline"
      onClick={() => document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' })}
    >
      {t('showReviewsButton.readReviews')}
    </button>
  );
}

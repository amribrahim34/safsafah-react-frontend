import type { BrandColors } from "@/types/models/brand";
import { getFixedT } from '@/lib/i18n-helpers';

interface SortBarProps {
  lang: string;
  sort: string;
  onChange: (value: string) => void;
  brand: Pick<BrandColors, "primary">;
}

export default function SortBar({ lang, sort, onChange, brand }: SortBarProps) {
  const t = getFixedT(lang, 'catalog');

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-neutral-600">{t('sortBar.sort')}</span>
      <select
        value={sort}
        onChange={e => onChange(e.target.value)}
        className="rounded-xl border border-neutral-300 px-3 py-2"
        style={{ outlineColor: brand.primary }}
      >
        <option value="relevance">{t('sortBar.relevance')}</option>
        <option value="priceAsc">{t('sortBar.priceAsc')}</option>
        <option value="priceDesc">{t('sortBar.priceDesc')}</option>
        <option value="rating">{t('sortBar.rating')}</option>
      </select>
    </div>
  );
}

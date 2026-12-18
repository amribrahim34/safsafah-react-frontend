import { getFixedT } from '@/lib/i18n-helpers';

interface ResultsMetaProps {
  lang: string;
  count: number;
  total: number;
  className?: string;
}

export default function ResultsMeta({
  lang,
  count,
  total,
  className = 'mb-3 text-sm text-neutral-600',
}: ResultsMetaProps) {
  return (
    <div className={className}>
      {getFixedT(lang, 'catalog')('resultsMeta.showing', { count, total })}
    </div>
  );
}

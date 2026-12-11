import { getFixedT } from '@/lib/i18n-helpers';

interface ResultsMetaProps {
  lang: string;
  count: number;
  total: number;
}

export default function ResultsMeta({ lang, count, total }: ResultsMetaProps) {
  return (
    <div className="mb-3 text-sm text-neutral-600">
      {getFixedT(lang, 'catalog')('resultsMeta.showing', { count, total })}
    </div>
  );
}

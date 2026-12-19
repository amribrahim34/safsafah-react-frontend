import { Check, X } from 'lucide-react';
import { getFixedT } from '@/lib/i18n-helpers';

interface RoutineDosDontsProps {
  dos: string[];
  donts: string[];
  locale: 'ar' | 'en';
}

/** The routine's rules of thumb: what to do, and what to avoid. Shows nothing when both are empty. */
export default function RoutineDosDonts({ dos, donts, locale }: RoutineDosDontsProps) {
  if (dos.length === 0 && donts.length === 0) return null;
  const t = getFixedT(locale, 'routines');

  const columns = [
    { key: 'dos', title: t('dosDonts.dos'), items: dos, Icon: Check, tone: 'border-[#8DA78A]/50 bg-[#8DA78A]/10', icon: 'text-[#3f6b3b]' },
    { key: 'donts', title: t('dosDonts.donts'), items: donts, Icon: X, tone: 'border-red-200 bg-red-50', icon: 'text-red-700' },
  ].filter((column) => column.items.length > 0);

  return (
    <section className={`mt-10 grid gap-4 ${columns.length > 1 ? 'md:grid-cols-2' : ''}`}>
      {columns.map(({ key, title, items, Icon, tone, icon }) => (
        <div key={key} className={`rounded-2xl border p-4 sm:p-5 ${tone}`}>
          <h2 className="text-lg font-extrabold text-[#2C2C2C]">{title}</h2>
          <ul className="mt-3 space-y-2">
            {items.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm leading-relaxed text-[#2C2C2C]/90">
                <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${icon}`} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

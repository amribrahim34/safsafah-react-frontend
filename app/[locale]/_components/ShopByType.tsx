import Link from "next/link";
import SectionHeader from "./SectionHeader";
import { getCategoriesTreeServer } from "@/lib/api/server/collections";
import { collectionViewAllPath } from "@/lib/home-links";
import { getLocalizedPath } from "@/lib/localized-path";
import { makeHomeT } from "@/lib/home-t";
import type { CategorySeoItem } from "@/types";
import { localizedName } from '@/lib/localized-name';

/** Sub-category ids per group, in the order they are shown. */
const GROUPS = [
  { key: 'skin', ids: [2, 27, 28, 33, 18, 30] },
  { key: 'hair', ids: [10, 11, 12, 34, 35] },
  { key: 'body', ids: [16, 24, 25] },
] as const;

function indexById(nodes: CategorySeoItem[], into = new Map<number, CategorySeoItem>()) {
  for (const node of nodes) {
    into.set(node.id, node);
    indexById(node.children ?? [], into);
  }
  return into;
}

/** Links straight to each kind of product. Names and slugs come from the category tree. */
export default async function ShopByType({ lang }: { lang: 'ar' | 'en' }) {
  const t = makeHomeT(lang);
  const byId = indexById(await getCategoriesTreeServer());

  const groups = GROUPS.map((group) => ({
    key: group.key,
    items: group.ids.flatMap((id) => byId.get(id) ?? []),
  })).filter((group) => group.items.length > 0);

  if (groups.length === 0) {
    return null;
  }

  return (
    <section id="shop-by-type" className="px-4 py-8">
      <SectionHeader title={t('homeSections.byType.title')} titleSize="base" />
      <div className="space-y-5">
        {groups.map((group) => (
          <div key={group.key}>
            <h3 className="mb-2 text-sm font-bold text-neutral-600">{t(`homeSections.byType.${group.key}`)}</h3>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {group.items.map((category) => (
                <li key={category.id}>
                  <Link
                    href={getLocalizedPath(collectionViewAllPath('category', category.id, category.slug), lang)}
                    className="flex h-full min-h-12 items-center justify-center rounded-xl border border-neutral-200 bg-white px-3 py-3 text-center text-sm font-semibold text-neutral-800 transition-colors hover:border-teal-500 hover:text-teal-800"
                  >
                    {localizedName(category, lang)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

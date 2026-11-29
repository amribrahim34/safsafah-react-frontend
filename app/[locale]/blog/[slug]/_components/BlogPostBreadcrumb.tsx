import Breadcrumbs from '@/components/ui/Breadcrumbs';
import type { BlogPost } from '@/types/models/blog';
import { resolveBlogTitle } from '@/lib/blog-utils';

interface Props {
  post: BlogPost;
  locale: string;
  t: (key: string) => string;
}

export default function BlogPostBreadcrumb({ post, locale, t }: Props) {
  const articleTitle = resolveBlogTitle(post, locale);
  const items = [
    { label: t('breadcrumbHome'), href: `/${locale}` },
    { label: t('breadcrumbBlog'), href: `/${locale}/blog` },
    { label: articleTitle },
  ];

  return (
    <Breadcrumbs
      items={items}
      locale={locale}
      ariaLabel={locale === 'ar' ? 'مسار التنقل' : 'Breadcrumb'}
    />
  );
}

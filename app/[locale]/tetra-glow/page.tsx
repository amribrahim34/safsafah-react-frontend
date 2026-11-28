import type { Metadata } from 'next';
import { NOINDEX_ROBOTS } from '@/lib/seo';
import TetraGlowLandingPage, {
  generateMetadata as generateLandingMetadata,
  generateStaticParams,
} from '../landing/tetra-glow/page';

/**
 * Legacy alias route for `/landing/tetra-glow`.
 * Kept `noindex, follow` (matching middleware `X-Robots-Tag`) with canonical
 * pointing to `/[locale]/landing/tetra-glow`.
 */
export async function generateMetadata(
  props: Parameters<typeof generateLandingMetadata>[0],
): Promise<Metadata> {
  const metadata = await generateLandingMetadata(props);
  return {
    ...metadata,
    robots: NOINDEX_ROBOTS,
  };
}

export { generateStaticParams };
export default TetraGlowLandingPage;

/**
 * Sections where the mobile bottom tab bar must not render.
 *
 * Each of these has its own fixed bar pinned to the bottom of the screen (sticky add-to-cart,
 * the cart/checkout totals bar, the landing-page order bar). Stacking the tab bar on top of
 * them hides the main buy button and sends taps to a tab instead. The skin quiz is the same:
 * its sticky Back/Next bar is the one thing to tap.
 */
const HIDDEN_SECTIONS = new Set(['cart', 'checkout', 'product', 'landing', 'quize']);

const LOCALES = new Set(['ar', 'en']);

export function shouldHideBottomTabs(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const [, first, second] = pathname.split('/');
  const section = LOCALES.has(first) ? second : first;
  // A single box pins its own add-to-cart bar; the list of boxes keeps the tabs.
  if (section === 'boxes') return Boolean(pathname.split('/')[LOCALES.has(first) ? 3 : 2]);
  return HIDDEN_SECTIONS.has(section);
}

/** True on the standalone ad landing pages (/ar/landing/<product>). */
export function isLandingPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const [, first, second] = pathname.split('/');
  return (LOCALES.has(first) ? second : first) === 'landing';
}

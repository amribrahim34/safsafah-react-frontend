import en from '../locales/en/collaborate.json';
import ar from '../locales/ar/collaborate.json';
import portalEn from '../locales/en/collaboratorPortal.json';
import portalAr from '../locales/ar/collaboratorPortal.json';

/** Route of the public "collaboration program" page (without the locale prefix). */
export const COLLABORATE_PATH = '/collaborate';
/** The application form (needs an account). */
export const COLLABORATE_APPLY_PATH = '/collaborate/apply';
/** The collaborator's own dashboard (needs an account). */
export const COLLABORATOR_DASHBOARD_PATH = '/collaborator';

export type CollaborateCopy = typeof en;

const COPY: Record<'en' | 'ar', CollaborateCopy> = { en, ar };

/**
 * Copy of the collaboration page for a locale. Reads the JSON directly, like lib/trust.ts,
 * so the page stays a plain server component.
 */
export function getCollaborateCopy(lang?: string | null): CollaborateCopy {
  return COPY[lang === 'en' ? 'en' : 'ar'];
}

export type CollaboratorPortalCopy = typeof portalEn;

const PORTAL: Record<'en' | 'ar', CollaboratorPortalCopy> = { en: portalEn, ar: portalAr };

/** Copy of the apply form and the collaborator dashboard. */
export function getCollaboratorPortalCopy(lang?: string | null): CollaboratorPortalCopy {
  return PORTAL[lang === 'en' ? 'en' : 'ar'];
}

/** Fills {{name}} style placeholders in a sentence. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => String(values[key] ?? ''));
}

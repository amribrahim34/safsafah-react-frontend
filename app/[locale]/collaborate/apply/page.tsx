'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import FormInput from '@/components/forms/FormInput';
import { ApiException } from '@/lib/api/client';
import { collaboratorService } from '@/lib/api/services';
import { COLLABORATOR_DASHBOARD_PATH, fill, getCollaboratorPortalCopy } from '@/lib/collaborate';
import { dirFor } from '@/lib/locale-codes';
import { getLocalizedPath, useLocale } from '@/lib/locale-navigation';
import { useRequireLogin } from '@/hooks/useRequireLogin';
import LoginRequired from '@/components/auth/LoginRequired';
import { useDir } from '@/hooks/useDir';
import { useAppSelector } from '@/store/hooks';
import type { CollaboratorApplication } from '@/types/models/collaborator';

const LINK_FIELDS = ['instagram_url', 'tiktok_url', 'facebook_url', 'youtube_url'] as const;
const CODE_PATTERN = /^[A-Za-z0-9_-]{3,30}$/;

type FormValues = Record<keyof CollaboratorApplication, string>;
type FormErrors = Partial<Record<keyof CollaboratorApplication, string>>;

const EMPTY: FormValues = {
  instagram_url: '',
  tiktok_url: '',
  facebook_url: '',
  youtube_url: '',
  requested_code: '',
  payout_method: '',
  payout_details: '',
};

const isUrl = (value: string) => /^https?:\/\/\S+\.\S+/i.test(value);

export default function CollaborateApplyPage() {
  const lang = useLocale();
  useDir();
  const dir = dirFor(lang === 'ar');
  const t = getCollaboratorPortalCopy(lang).apply;
  const router = useRouter();
  const { ready, needsLogin } = useRequireLogin();
  const user = useAppSelector((state) => state.auth.user);

  const [values, setValues] = useState<FormValues>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const dashboardHref = getLocalizedPath(COLLABORATOR_DASHBOARD_PATH, lang);

  // Someone who already applied (and was not rejected) belongs on the dashboard, not here.
  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    collaboratorService
      .getProfile()
      .then(({ data }) => {
        if (cancelled) return;
        if (data && data.status !== 'REJECTED') router.replace(dashboardHref);
        else setChecking(false);
      })
      .catch(() => !cancelled && setChecking(false));
    return () => {
      cancelled = true;
    };
  }, [ready, router, dashboardHref]);

  const set = (field: keyof FormValues) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = (): FormErrors => {
    const found: FormErrors = {};
    const filled = LINK_FIELDS.filter((f) => values[f].trim() !== '');

    if (filled.length === 0) found.instagram_url = t.errors.linkRequired;
    for (const field of filled) if (!isUrl(values[field].trim())) found[field] = t.errors.invalidUrl;
    if (values.requested_code.trim() && !CODE_PATTERN.test(values.requested_code.trim())) {
      found.requested_code = t.errors.codeFormat;
    }
    return found;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      document.getElementById(`collab-${Object.keys(found)[0]}`)?.focus();
      return;
    }

    // Only send what was filled in.
    const payload = Object.fromEntries(
      Object.entries(values)
        .map(([key, value]) => [key, value.trim()])
        .filter(([, value]) => value !== ''),
    ) as CollaboratorApplication;

    setSubmitting(true);
    try {
      await collaboratorService.apply(payload);
      setDone(true);
    } catch (error) {
      if (error instanceof ApiException && error.statusCode === 409) {
        router.replace(dashboardHref);
        return;
      }
      if (error instanceof ApiException && error.errors) {
        const server: FormErrors = {};
        if (error.errors.requested_code) server.requested_code = t.errors.codeTaken;
        for (const field of LINK_FIELDS) if (error.errors[field]) server[field] = t.errors.invalidUrl;
        if (Object.keys(server).length > 0) {
          setErrors(server);
          return;
        }
      }
      setFormError(t.errors.generic);
    } finally {
      setSubmitting(false);
    }
  };

  const shell = (children: React.ReactNode) => (
    <div className="min-h-screen bg-white text-neutral-900" dir={dir}>
      <main className="mx-auto max-w-2xl px-4 py-8 md:py-12">{children}</main>
    </div>
  );

  if (needsLogin) {
    return <LoginRequired />;
  }

  if (!ready || checking) {
    return shell(<p className="py-20 text-center text-neutral-600" role="status">{t.loading}</p>);
  }

  if (done) {
    return shell(
      <div className="rounded-3xl border border-[#007F75]/25 bg-[#007F75]/[0.06] p-6 md:p-8" role="status">
        <h1 className="text-2xl font-extrabold text-[#0F3D39]">{t.success.title}</h1>
        <p className="mt-3 leading-relaxed text-neutral-800">{t.success.body}</p>
        <Link
          href={dashboardHref}
          className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-[#0F3D39] px-6 py-3 font-bold text-white hover:bg-[#007F75] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007F75]"
        >
          {t.success.cta}
        </Link>
      </div>,
    );
  }

  return shell(
    <>
      <h1 className="text-2xl font-extrabold text-[#0F3D39] md:text-3xl">{t.title}</h1>
      <p className="mt-3 leading-relaxed text-neutral-700">{t.intro}</p>
      {user?.name && (
        <p className="mt-2 text-sm font-semibold text-neutral-600">{fill(t.signedInAs, { name: user.name })}</p>
      )}

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-8">
        <fieldset>
          <legend className="text-lg font-extrabold">{t.linksTitle}</legend>
          <p className="mb-3 mt-1 text-sm text-neutral-600">{t.linksHint}</p>
          {LINK_FIELDS.map((field) => (
            <FormInput
              key={field}
              id={`collab-${field}`}
              name={field}
              type="url"
              dir="ltr"
              inputMode="url"
              autoComplete="off"
              label={t[field.replace('_url', '') as 'instagram' | 'tiktok' | 'facebook' | 'youtube']}
              placeholder={t.linkPlaceholder}
              value={values[field]}
              onChange={set(field)}
              error={errors[field]}
            />
          ))}
        </fieldset>

        <fieldset>
          <legend className="text-lg font-extrabold">{t.codeTitle}</legend>
          <p className="mb-3 mt-1 text-sm text-neutral-600">{t.codeHint}</p>
          <FormInput
            id="collab-requested_code"
            name="requested_code"
            dir="ltr"
            autoComplete="off"
            label={t.codeLabel}
            placeholder={t.codePlaceholder}
            value={values.requested_code}
            onChange={set('requested_code')}
            error={errors.requested_code}
          />
        </fieldset>

        <fieldset>
          <legend className="text-lg font-extrabold">{t.payoutTitle}</legend>
          <p className="mb-3 mt-1 text-sm text-neutral-600">{t.payoutHint}</p>
          <FormInput
            id="collab-payout_method"
            name="payout_method"
            autoComplete="off"
            label={t.payoutMethod}
            placeholder={t.payoutMethodPlaceholder}
            value={values.payout_method}
            onChange={set('payout_method')}
          />
          <FormInput
            id="collab-payout_details"
            name="payout_details"
            dir="ltr"
            autoComplete="off"
            label={t.payoutDetails}
            value={values.payout_details}
            onChange={set('payout_details')}
          />
        </fieldset>

        {formError && (
          <div role="alert" className="rounded-2xl border border-red-300 bg-red-50 p-3 text-sm text-red-700">
            {formError}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#0F3D39] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#007F75] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007F75] disabled:opacity-60 sm:w-auto"
        >
          {submitting ? t.submitting : t.submit}
        </button>
      </form>
    </>,
  );
}

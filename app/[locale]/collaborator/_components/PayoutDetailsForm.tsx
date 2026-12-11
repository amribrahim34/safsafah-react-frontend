'use client';

import { useState, type FormEvent } from 'react';
import FormInput from '@/components/forms/FormInput';
import { collaboratorService } from '@/lib/api/services';
import type { CollaboratorPortalCopy } from '@/lib/collaborate';
import type { Collaborator } from '@/types/models/collaborator';

export default function PayoutDetailsForm({
  collaborator,
  t,
  onSaved,
}: {
  collaborator: Collaborator;
  t: CollaboratorPortalCopy['dashboard']['payoutDetails'];
  onSaved: (collaborator: Collaborator) => void;
}) {
  const [method, setMethod] = useState(collaborator.payoutMethod ?? '');
  const [details, setDetails] = useState(collaborator.payoutDetails ?? '');
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setState('saving');
    try {
      const updated = await collaboratorService.updateProfile({
        payout_method: method.trim(),
        payout_details: details.trim(),
      });
      onSaved(updated);
      setState('saved');
    } catch {
      setState('error');
    }
  };

  return (
    <section className="rounded-3xl border border-neutral-200 p-5 md:p-6">
      <h2 className="text-xl font-extrabold text-[#0F3D39]">{t.title}</h2>
      <p className="mt-1 text-sm text-neutral-600">{t.hint}</p>
      <form onSubmit={onSubmit} className="mt-4 grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <FormInput
          name="payout_method"
          autoComplete="off"
          label={t.method}
          value={method}
          onChange={(e) => {
            setMethod(e.target.value);
            setState('idle');
          }}
        />
        <FormInput
          name="payout_details"
          dir="ltr"
          autoComplete="off"
          label={t.details}
          value={details}
          onChange={(e) => {
            setDetails(e.target.value);
            setState('idle');
          }}
        />
        <div className="flex items-center gap-3 sm:col-span-2">
          <button
            type="submit"
            disabled={state === 'saving'}
            className="min-h-11 rounded-full bg-[#0F3D39] px-6 font-bold text-white hover:bg-[#007F75] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007F75] disabled:opacity-60"
          >
            {state === 'saving' ? t.saving : t.save}
          </button>
          <span role="status" className={`text-sm ${state === 'error' ? 'text-red-700' : 'text-[#007F75]'}`}>
            {state === 'saved' && t.saved}
            {state === 'error' && t.error}
          </span>
        </div>
      </form>
    </section>
  );
}

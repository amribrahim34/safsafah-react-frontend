'use client';

import { useRouter } from 'next/navigation';

export default function RetryButton({ label }: { label: string }) {
  const router = useRouter();
  return (
    <button type="button" onClick={() => router.refresh()} className="h-12 rounded-xl bg-brand px-6 font-semibold text-white hover:bg-brand-dark">
      {label}
    </button>
  );
}

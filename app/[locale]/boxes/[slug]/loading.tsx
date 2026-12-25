export default function Loading() {
  return (
    <main className="mx-auto grid max-w-6xl animate-pulse gap-8 px-4 py-6 motion-reduce:animate-none lg:grid-cols-2" aria-busy="true">
      <div className="aspect-[4/3] rounded-2xl bg-brand-mint" />
      <div>
        <div className="h-8 w-3/4 rounded-lg bg-neutral-200" />
        <div className="mt-3 h-6 w-1/3 rounded-lg bg-neutral-100" />
        {[1, 2, 3].map((i) => <div key={i} className="mt-3 h-16 rounded-xl bg-neutral-100" />)}
        <div className="mt-6 h-40 rounded-2xl bg-brand-mint" />
      </div>
    </main>
  );
}

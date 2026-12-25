/** The shape of the list: title, filters and trays. */
export default function Loading() {
  return (
    <main className="mx-auto max-w-6xl animate-pulse px-4 py-6 motion-reduce:animate-none" aria-busy="true">
      <div className="h-8 w-3/4 rounded-lg bg-neutral-200" />
      <div className="mt-3 h-5 w-full max-w-xl rounded-lg bg-neutral-100" />
      <div className="mt-4 flex gap-2">
        {[1, 2, 3, 4].map((i) => <div key={i} className="h-11 w-16 rounded-full bg-neutral-100" />)}
      </div>
      <div className="mt-8 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i}>
            <div className="aspect-[4/3] rounded-2xl bg-brand-mint" />
            <div className="mt-3 h-5 w-2/3 rounded bg-neutral-200" />
          </div>
        ))}
      </div>
    </main>
  );
}

/** The shape of a gift page: tinted hero, a group heading and two cards. */
export default function Loading() {
  return (
    <main className="animate-pulse motion-reduce:animate-none" aria-busy="true">
      <div className="bg-neutral-100">
        <div className="mx-auto max-w-[1120px] px-5 pt-[30px]">
          <div className="h-11 w-4/5 rounded-lg bg-neutral-200" />
          <div className="mt-4 h-5 w-full max-w-md rounded bg-neutral-200" />
          <div className="mt-2 h-5 w-2/3 max-w-xs rounded bg-neutral-200" />
          <div className="flex h-[180px] items-end justify-center gap-2.5 pb-2">
            {[130, 80, 125, 150, 135].map((height, i) => <div key={i} className="w-12 rounded-t-xl bg-neutral-200" style={{ height }} />)}
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-[1120px] pt-[34px]">
        <div className="mx-5 h-8 w-2/3 max-w-sm rounded-lg bg-neutral-200" />
        <div className="mt-4 flex gap-3 overflow-hidden px-5">
          {[1, 2, 3].map((i) => <div key={i} className="h-[470px] w-[292px] shrink-0 rounded-3xl bg-neutral-100" />)}
        </div>
      </div>
    </main>
  );
}

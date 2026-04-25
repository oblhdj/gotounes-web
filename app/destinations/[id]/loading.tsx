export default function DestinationDetailLoading() {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <section className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <article className="space-y-3 rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
          <div className="h-4 w-24 animate-pulse rounded bg-zinc-200" />
          <div className="h-10 w-72 animate-pulse rounded bg-zinc-200" />
          <div className="h-6 w-full animate-pulse rounded bg-zinc-200" />
          <div className="h-20 w-full animate-pulse rounded bg-zinc-200" />
        </article>
        <aside className="space-y-3 rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
          <div className="h-6 w-24 animate-pulse rounded bg-zinc-200" />
          <div className="h-44 w-full animate-pulse rounded bg-zinc-200" />
        </aside>
      </section>
      <section className="space-y-3 rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
        <div className="h-7 w-32 animate-pulse rounded bg-zinc-200" />
        <div className="h-24 w-full animate-pulse rounded bg-zinc-200" />
      </section>
    </main>
  );
}

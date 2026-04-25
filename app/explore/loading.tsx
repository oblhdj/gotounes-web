import { DestinationCardSkeleton } from "@/components/destination-card";

export default function ExploreLoading() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-4 h-10 w-56 animate-pulse rounded bg-zinc-200" />
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <aside className="hidden rounded-2xl border border-black/10 bg-white p-4 shadow-sm lg:block">
          <div className="space-y-3">
            <div className="h-4 w-24 animate-pulse rounded bg-zinc-200" />
            <div className="h-10 w-full animate-pulse rounded bg-zinc-200" />
            <div className="h-4 w-28 animate-pulse rounded bg-zinc-200" />
            <div className="h-24 w-full animate-pulse rounded bg-zinc-200" />
            <div className="h-4 w-32 animate-pulse rounded bg-zinc-200" />
            <div className="h-8 w-full animate-pulse rounded bg-zinc-200" />
          </div>
        </aside>
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 12 }).map((_, index) => (
            <DestinationCardSkeleton key={index} />
          ))}
        </section>
      </div>
    </main>
  );
}

import { DestinationCardSkeleton } from "@/components/destination-card";

export default function ProfileLoading() {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="h-10 w-56 animate-pulse rounded bg-zinc-200" />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
          <div className="h-6 w-40 animate-pulse rounded bg-zinc-200" />
          <div className="h-10 w-full animate-pulse rounded bg-zinc-200" />
          <div className="h-24 w-full animate-pulse rounded bg-zinc-200" />
        </div>
        <div className="space-y-3">
          <DestinationCardSkeleton />
        </div>
      </div>
    </main>
  );
}

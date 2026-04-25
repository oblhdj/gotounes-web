export default function SubmitLoading() {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-5 px-4 py-6 sm:px-6">
      <div className="h-10 w-48 animate-pulse rounded bg-zinc-200" />
      <div className="space-y-3 rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
        <div className="h-10 w-full animate-pulse rounded bg-zinc-200" />
        <div className="h-10 w-full animate-pulse rounded bg-zinc-200" />
        <div className="h-24 w-full animate-pulse rounded bg-zinc-200" />
        <div className="h-10 w-32 animate-pulse rounded bg-zinc-200" />
      </div>
    </main>
  );
}

"use client";

export default function DestinationError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-[50vh] w-full max-w-3xl flex-col items-center justify-center gap-3 px-4 text-center">
      <h2 className="text-2xl font-semibold text-[#1A1A1A]">Unable to load destination</h2>
      <p className="text-[#4a4a4a]">Please retry in a moment.</p>
      <button
        type="button"
        onClick={reset}
        className="rounded-xl bg-[#00A86B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#007a4f]"
      >
        Retry
      </button>
    </main>
  );
}

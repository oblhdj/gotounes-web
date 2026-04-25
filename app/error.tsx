"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-3xl font-semibold text-[#1A1A1A]">Something went wrong</h1>
      <p className="text-[#4a4a4a]">Please try again. If the issue persists, refresh the page.</p>
      <button
        type="button"
        onClick={reset}
        className="rounded-xl bg-[#00A86B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#007a4f]"
      >
        Try again
      </button>
    </main>
  );
}

type Props = {
  tone?: "success" | "error" | "info";
  message: string;
};

export function ToastMessage({ tone = "info", message }: Props) {
  const toneClass =
    tone === "success"
      ? "border-[#00A86B]/30 bg-[#dcf7ea] text-[#0f7a4b]"
      : tone === "error"
        ? "border-[#fda29b] bg-[#fee4e2] text-[#b42318]"
        : "border-black/10 bg-zinc-100 text-[#333]";

  return (
    <p role="status" aria-live="polite" className={`rounded-xl border px-3 py-2 text-sm ${toneClass}`}>
      {message}
    </p>
  );
}

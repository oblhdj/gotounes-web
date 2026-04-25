type Props = {
  display_name: string | null;
  rating: number;
  body: string | null;
  created_at: string;
};

function toStars(rating: number) {
  const score = Math.max(1, Math.min(5, Math.round(rating)));
  return "★".repeat(score) + "☆".repeat(5 - score);
}

export function ReviewCard({ display_name, rating, body, created_at }: Props) {
  const formattedDate = new Date(created_at).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <article className="rounded-xl border border-black/10 bg-white p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-[#1A1A1A]">{display_name || "Traveler"}</p>
        <p className="text-xs text-[#666]">{formattedDate}</p>
      </div>
      <p className="text-sm font-semibold text-[#F5A623]">{toStars(rating)}</p>
      <p className="mt-1 text-sm text-[#333]">{body || "No comment provided."}</p>
    </article>
  );
}

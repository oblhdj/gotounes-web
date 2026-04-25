import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Wallet } from "lucide-react";
import { SafetyBadge } from "@/components/safety-badge";

type DestinationCardProps = {
  id: string;
  name: string;
  region: string | null;
  category: string | null;
  image_url: string | null;
  is_verified: boolean | null;
  safety_score: number | null;
  avg_price_tnd: number | null;
};

const categoryStyles: Record<string, string> = {
  beach: "bg-sky-100 text-sky-700",
  camp: "bg-emerald-100 text-emerald-700",
  heritage: "bg-amber-100 text-amber-700",
  food: "bg-orange-100 text-orange-700",
  hike: "bg-rose-100 text-rose-700",
};

function getCategoryStyle(category: string | null) {
  if (!category) return "bg-zinc-100 text-zinc-700";
  return categoryStyles[category.toLowerCase()] ?? "bg-zinc-100 text-zinc-700";
}

export function DestinationCard({
  id,
  name,
  region,
  category,
  image_url,
  is_verified,
  safety_score,
  avg_price_tnd,
}: DestinationCardProps) {
  return (
    <article className="flex h-[360px] flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-44 w-full flex-shrink-0">
        <Image
          src={image_url || "/placeholder.svg"}
          alt={name}
          fill
          unoptimized
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs uppercase tracking-wide text-[#00A86B]">{region || "Unknown region"}</p>
              <h3 className="truncate text-lg font-semibold text-[#1A1A1A]">{name}</h3>
            </div>
            {is_verified ? (
              <span className="inline-flex flex-shrink-0 items-center gap-1 rounded-full bg-[#dcf7ea] px-2 py-1 text-xs font-medium text-[#0f7a4b]">
                <CheckCircle2 size={14} /> Verified
              </span>
            ) : null}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className={`rounded-full px-3 py-1 ${getCategoryStyle(category)}`}>{category || "General"}</span>
            <span className="inline-flex items-center gap-1 font-medium text-[#1A1A1A]">
              <Wallet size={15} />
              {avg_price_tnd ? `${avg_price_tnd} TND` : "Price N/A"}
            </span>
          </div>

          <SafetyBadge score={safety_score} />

          <Link
            href={`/destinations/${id}`}
            className="inline-flex w-full items-center justify-center rounded-xl bg-[#00A86B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#007a4f]"
          >
            View destination
          </Link>
        </div>
      </div>
    </article>
  );
}

export function DestinationCardSkeleton() {
  return (
    <article className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
      <div className="h-48 w-full animate-pulse bg-zinc-200" />
      <div className="space-y-3 p-4">
        <div className="space-y-2">
          <div className="h-3 w-24 animate-pulse rounded bg-zinc-200" />
          <div className="h-5 w-40 animate-pulse rounded bg-zinc-200" />
        </div>
        <div className="flex items-center justify-between">
          <div className="h-6 w-20 animate-pulse rounded-full bg-zinc-200" />
          <div className="h-4 w-16 animate-pulse rounded bg-zinc-200" />
        </div>
        <div className="h-6 w-20 animate-pulse rounded-full bg-zinc-200" />
        <div className="h-9 w-full animate-pulse rounded-xl bg-zinc-200" />
      </div>
    </article>
  );
}

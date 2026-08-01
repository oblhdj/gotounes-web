import Image from "next/image";
import { notFound } from "next/navigation";
import { Shield } from "lucide-react";
import { FavoritesToggle } from "@/components/favorites-toggle";
import { ReportProblemModal } from "@/components/report-problem-modal";
import { ReviewCard } from "@/components/review-card";
import { ShareSpotButton } from "@/components/share-spot-button";
import { getCurrentUser, getDestinationDetailById, getFavoritesForUser } from "@/lib/data";
import { sanitizeExternalUrl } from "@/lib/validation";

type Props = {
  params: Promise<{ id: string }>;
};

function getSafetyColor(score: number | null) {
  if (score === null) return "text-[#666]";
  if (score >= 4) return "text-[#00A86B]";
  if (score === 3) return "text-[#F5A623]";
  return "text-[#e11d48]";
}

export default async function DestinationDetailPage({ params }: Props) {
  const { id } = await params;
  const detail = await getDestinationDetailById(id);

  if (!detail) notFound();

  const user = await getCurrentUser();
  const favoriteIds = user ? await getFavoritesForUser(user.id) : [];
  const isFavorite = favoriteIds.includes(detail.destination.id);
  // Sanitized at render too: rows created before validation existed (or written
  // directly to the DB) could still hold a script-bearing URL.
  const mapsLink = sanitizeExternalUrl(
    (detail.destination as { maps_link?: string | null }).maps_link ?? null,
  );

  const gallery = detail.images.length
    ? detail.images.map((image) => image.url)
    : detail.destination.image_url
      ? [detail.destination.image_url]
      : ["/placeholder.svg"];

  // Structured data lets search engines show this place as a rich result
  // (name, rating, price) rather than a plain blue link.
  const ratings = detail.reviews.map((review) => review.rating).filter(Boolean);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    name: detail.destination.name,
    description: detail.destination.description || undefined,
    image: gallery[0]?.startsWith("http") ? gallery[0] : undefined,
    address: {
      "@type": "PostalAddress",
      addressRegion: detail.destination.region || undefined,
      addressCountry: "TN",
    },
    ...(detail.destination.lat && detail.destination.lng
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: detail.destination.lat,
            longitude: detail.destination.lng,
          },
        }
      : {}),
    ...(ratings.length
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1),
            reviewCount: ratings.length,
          },
        }
      : {}),
  };

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        // Escaping `<` prevents a place name from closing the script tag.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className="relative h-64 w-full overflow-hidden rounded-2xl sm:h-80">
        <Image
          src={gallery[0]}
          alt={detail.destination.name}
          fill
          unoptimized
          className="object-cover"
        />
      </div>

      <section className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <article className="space-y-4 rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-wide text-[#00A86B]">{detail.destination.region || "Tunisia"}</p>
            <h1 className="text-3xl font-semibold tracking-tight text-[#1A1A1A] sm:text-4xl">{detail.destination.name}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full bg-zinc-100 px-3 py-1 text-[#333]">{detail.destination.category || "General"}</span>
            {detail.destination.is_verified ? (
              <span className="rounded-full bg-[#dcf7ea] px-3 py-1 font-medium text-[#0f7a4b]">Verified</span>
            ) : null}
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold ${
                (detail.destination.safety_score ?? 0) >= 4
                  ? "bg-[#dcf7ea] text-[#0f7a4b]"
                  : (detail.destination.safety_score ?? 0) === 3
                    ? "bg-amber-100 text-amber-700"
                    : "bg-rose-100 text-rose-700"
              }`}
            >
              <Shield size={15} />
              Safety score: {detail.destination.safety_score ?? "N/A"}
            </span>
            <span className="rounded-full bg-zinc-100 px-3 py-1 font-medium text-[#333]">
              {detail.destination.avg_price_tnd ?? "N/A"} TND
            </span>
            {mapsLink ? (
              <a
                href={mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full bg-[#00A86B] px-3 py-1 text-sm font-medium text-white transition hover:bg-[#007a4f]"
              >
                Get directions ↗
              </a>
            ) : null}
          </div>

          {detail.destination.safety_note ? (
            <p className="italic text-[#6a6a6a]">{detail.destination.safety_note}</p>
          ) : null}

          <p className="text-[#333]">{detail.destination.description || "No description available yet."}</p>

          <div className="flex flex-wrap items-center gap-2">
            <FavoritesToggle destinationId={detail.destination.id} isInitiallyFavorite={isFavorite} />
            <ShareSpotButton
              id={detail.destination.id}
              name={detail.destination.name}
              region={detail.destination.region}
            />
            <ReportProblemModal destinationId={detail.destination.id} />
          </div>
        </article>

        <aside className="space-y-3 rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
          <h2 className="text-xl font-semibold text-[#1A1A1A]">Gallery</h2>
          <div className="flex snap-x gap-3 overflow-x-auto pb-1 md:grid md:grid-cols-2 md:overflow-visible">
            {gallery.map((url, index) => (
              <div key={`${url}-${index}`} className="relative h-44 min-w-[85%] snap-center overflow-hidden rounded-xl sm:min-w-[60%] md:min-w-0">
                <Image
                  src={url}
                  alt={`${detail.destination.name} image ${index + 1}`}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </aside>
      </section>

      <section className="space-y-3 rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
        <h2 className="text-2xl font-semibold text-[#1A1A1A]">Reviews ({detail.reviews.length})</h2>
        {detail.reviews.length ? (
          <div className="space-y-3">
            {detail.reviews.map((review) => (
              <ReviewCard
                key={review.id}
                display_name={review.profile?.display_name ?? null}
                rating={review.rating}
                body={review.body}
                created_at={review.created_at}
              />
            ))}
          </div>
        ) : (
          <p className="text-[#555]">No reviews yet — be the first to visit and share your experience.</p>
        )}
      </section>
    </main>
  );
}

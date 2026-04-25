import Link from "next/link";
import { DestinationCard } from "@/components/destination-card";
import { HomeSearchControls } from "@/components/home-search-controls";
import { getCurrentUser, getDestinations } from "@/lib/data";

type Props = {
  searchParams: Promise<{
    q?: string;
    category?: string;
  }>;
};

const categories = ["all", "beach", "camp", "heritage", "food", "hike"] as const;

function buildCategoryHref(category: string, query: string) {
  const params = new URLSearchParams();

  if (query) {
    params.set("q", query);
  }

  if (category !== "all") {
    params.set("category", category);
  }

  const search = params.toString();
  return search ? `/?${search}` : "/";
}

function CategoryRail({
  title,
  items,
}: {
  title: string;
  items: Awaited<ReturnType<typeof getDestinations>>;
}) {
  if (!items.length) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold tracking-tight text-[#1A1A1A]">{title}</h2>
      </div>
      <div className="flex snap-x gap-4 overflow-x-auto pb-2">
        {items.map((destination) => (
          <div key={destination.id} className="min-w-[260px] max-w-[260px] snap-start">
            <DestinationCard
              id={destination.id}
              name={destination.name}
              region={destination.region}
              category={destination.category}
              image_url={destination.image_url}
              is_verified={destination.is_verified}
              safety_score={destination.safety_score}
              avg_price_tnd={destination.avg_price_tnd}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

export default async function HomePage({ searchParams }: Props) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const query = params.q?.trim() ?? "";
  const selectedCategory = categories.includes((params.category ?? "all") as (typeof categories)[number])
    ? (params.category ?? "all")
    : "all";

  const destinations = await getDestinations({
    query,
    category: selectedCategory,
    verifiedOnly: true,
    liveOnly: true,
  });
  const fallbackDestinations = destinations.length
    ? destinations
    : await getDestinations({
        query,
        category: selectedCategory,
      });

  if (!user) {
    const previewDestinations = fallbackDestinations.slice(0, 8);
    const beachPreview = previewDestinations.filter((d) => d.category?.toLowerCase() === "beach");
    const heritagePreview = previewDestinations.filter((d) => d.category?.toLowerCase() === "heritage");
    return (
      <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
        <section className="space-y-4 rounded-3xl bg-[#0d2b1e] p-5 text-white sm:p-8">
          <div className="mx-auto max-w-2xl space-y-2 text-center">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Discover Tunisia
            </h1>
            <p className="text-sm text-white/75 sm:text-base">
              Verified places. Real prices. Honest safety notes.
            </p>
          </div>

          <HomeSearchControls
            key={`${query}:${selectedCategory}`}
            initialQuery={query}
            category={selectedCategory}
          />

          <div className="flex justify-center">
            <Link
              href="/auth"
              className="rounded-xl bg-[#00A86B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#007a4f]"
            >
              Sign In / Sign Up
            </Link>
          </div>
        </section>

        <CategoryRail title="Featured places" items={previewDestinations} />
        <CategoryRail title="Beach escapes" items={beachPreview} />
        <CategoryRail title="Historical gems" items={heritagePreview} />
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <section className="space-y-4 rounded-3xl bg-[#0d2b1e] p-5 text-white sm:p-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Discover Tunisia</h1>
          <p className="mt-2 text-sm text-white/80 sm:text-base">Verified places worth your next trip.</p>
        </div>

        <HomeSearchControls key={`${query}:${selectedCategory}`} initialQuery={query} category={selectedCategory} />

        <div className="flex flex-wrap gap-2">
          {categories.map((category) => {
            const active = selectedCategory === category;

            return (
              <Link
                key={category}
                href={buildCategoryHref(category, query)}
                className={`rounded-full px-3 py-1 text-sm capitalize transition ${
                  active ? "bg-[#00A86B] text-white" : "bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {category}
              </Link>
            );
          })}
        </div>
      </section>

      {fallbackDestinations.length ? (
        <>
          <CategoryRail title="Trending now" items={fallbackDestinations.slice(0, 10)} />
          <CategoryRail
            title="Coastal vibes"
            items={fallbackDestinations.filter((d) => d.category?.toLowerCase() === "beach").slice(0, 10)}
          />
          <CategoryRail
            title="Culture & history"
            items={fallbackDestinations.filter((d) => d.category?.toLowerCase() === "heritage").slice(0, 10)}
          />
        </>
      ) : (
        <p className="rounded-2xl border border-black/10 bg-white px-4 py-6 text-center text-[#1A1A1A]">
          No places found — try a different filter.
        </p>
      )}
    </main>
  );
}

import Link from "next/link";
import { DestinationCard } from "@/components/destination-card";
import { ExploreFilters } from "@/components/explore-filters";
import { getExploreDestinations } from "@/lib/data";

type SearchParams = {
  region?: string;
  category?: string | string[];
  minSafety?: string;
  sort?: string;
  page?: string;
};

type Props = {
  searchParams: Promise<SearchParams>;
};

function parseCategories(value: string | string[] | undefined) {
  if (!value) return [] as string[];
  return Array.isArray(value) ? value : [value];
}

function buildPageHref(page: number, params: SearchParams) {
  const search = new URLSearchParams();

  if (params.region && params.region !== "all") {
    search.set("region", params.region);
  }

  for (const category of parseCategories(params.category)) {
    search.append("category", category);
  }

  if (params.minSafety && Number(params.minSafety) > 1) {
    search.set("minSafety", params.minSafety);
  }

  if (params.sort && params.sort !== "top_rated") {
    search.set("sort", params.sort);
  }

  if (page > 1) {
    search.set("page", String(page));
  }

  const query = search.toString();
  return query ? `/explore?${query}` : "/explore";
}

export default async function ExplorePage({ searchParams }: Props) {
  const params = await searchParams;

  const region = params.region ?? "all";
  const categories = parseCategories(params.category);
  const minSafetyScore = Math.min(5, Math.max(1, Number(params.minSafety ?? "1") || 1));
  const sort = params.sort === "newest" ? "newest" : "top_rated";
  const page = Math.max(1, Number(params.page ?? "1") || 1);

  const result = await getExploreDestinations({
    region,
    categories,
    minSafetyScore,
    sort,
    page,
    pageSize: 12,
  });

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-4">
        <h1 className="text-3xl font-semibold tracking-tight text-[#1A1A1A]">Explore Tunisia</h1>
        <p className="mt-1 text-sm text-[#4a4a4a]">Filter destinations by region, category, safety score, and sort mode.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <ExploreFilters
          selectedRegion={region}
          selectedCategories={categories}
          minSafetyScore={minSafetyScore}
          sort={sort}
        />

        <section className="space-y-4">
          {result.data.length ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {result.data.map((destination) => (
                  <DestinationCard
                    key={destination.id}
                    id={destination.id}
                    name={destination.name}
                    region={destination.region}
                    category={destination.category}
                    image_url={destination.image_url}
                    is_verified={destination.is_verified}
                    safety_score={destination.safety_score}
                    avg_price_tnd={destination.avg_price_tnd}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between rounded-xl border border-black/10 bg-white px-4 py-3 text-sm">
                <p className="text-[#1A1A1A]">
                  Page {result.page} of {Math.max(1, result.totalPages)}
                </p>
                <div className="flex items-center gap-2">
                  {result.page > 1 ? (
                    <Link
                      href={buildPageHref(result.page - 1, params)}
                      className="rounded-lg border border-black/20 px-3 py-1.5 text-[#1A1A1A] transition hover:bg-black/5"
                    >
                      Previous
                    </Link>
                  ) : (
                    <span className="rounded-lg border border-black/10 px-3 py-1.5 text-[#9a9a9a]">Previous</span>
                  )}

                  {result.page < result.totalPages ? (
                    <Link
                      href={buildPageHref(result.page + 1, params)}
                      className="rounded-lg bg-[#00A86B] px-3 py-1.5 font-medium text-white transition hover:bg-[#007a4f]"
                    >
                      Next
                    </Link>
                  ) : (
                    <span className="rounded-lg border border-black/10 px-3 py-1.5 text-[#9a9a9a]">Next</span>
                  )}
                </div>
              </div>
            </>
          ) : (
            <p className="rounded-2xl border border-black/10 bg-white px-4 py-6 text-center text-[#1A1A1A]">
              No places found — try a different filter.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

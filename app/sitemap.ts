import type { MetadataRoute } from "next";
import { getDestinations } from "@/lib/data";
import { SITE_URL } from "@/lib/constants";

// Tells search engines which pages exist. Place pages are the long tail that
// makes organic search work — one indexable page per destination.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/explore`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/map`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/submit`, changeFrequency: "monthly", priority: 0.5 },
  ];

  try {
    const destinations = await getDestinations({ liveOnly: true });

    return [
      ...staticRoutes,
      ...destinations.map((destination) => ({
        url: `${SITE_URL}/destinations/${destination.id}`,
        lastModified: destination.created_at ? new Date(destination.created_at) : undefined,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    ];
  } catch {
    // A database outage must not break the sitemap entirely — serve the static
    // routes so crawlers still get something valid.
    return staticRoutes;
  }
}

import { MapWrapper } from "./map-wrapper";
import { getDestinations } from "@/lib/data";

export default async function MapPage() {
  const destinations = await getDestinations({});

  const places = destinations
    .filter((d) => d.lat != null && d.lng != null)
    .map((d) => ({
      id: d.id,
      name: d.name,
      category: d.category,
      lat: d.lat as number,
      lng: d.lng as number,
      safety_score: d.safety_score,
      avg_price_tnd: d.avg_price_tnd,
    }));

  return (
    <main className="h-[calc(100vh-64px)] w-full">
      {places.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
          <p className="text-4xl">📍</p>
          <p className="text-lg font-semibold text-[#1A1A1A]">No places on the map yet</p>
          <p className="text-sm text-[#666]">Places appear here once they have GPS coordinates</p>
        </div>
      ) : (
        <MapWrapper places={places} />
      )}
    </main>
  );
}

"use client";
import dynamic from "next/dynamic";

const MapClient = dynamic(() => import("@/components/map-client").then((mod) => mod.MapClient), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <p className="text-[#666]">Loading map...</p>
    </div>
  ),
});

type Place = {
  id: string;
  name: string;
  category: string | null;
  lat: number;
  lng: number;
  safety_score: number | null;
  avg_price_tnd: number | null;
};

export function MapWrapper({ places }: { places: Place[] }) {
  return <MapClient places={places} />;
}

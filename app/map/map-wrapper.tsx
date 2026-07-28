"use client";
import dynamic from "next/dynamic";
import { ErrorBoundary } from "@/components/error-boundary";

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
  return (
    <ErrorBoundary
      fallback={
        <div className="flex h-full w-full items-center justify-center text-[#666]">
          Map failed to load. Please refresh the page.
        </div>
      }
    >
      <MapClient places={places} />
    </ErrorBoundary>
  );
}

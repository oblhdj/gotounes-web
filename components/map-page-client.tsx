"use client";

import dynamic from "next/dynamic";

type MapDestination = {
  id: string;
  name: string;
  category: string | null;
  lat: number;
  lng: number;
  safety_score: number | null;
  avg_price_tnd: number | null;
};

type Props = {
  destinations: MapDestination[];
};

const DynamicMapView = dynamic(() => import("@/components/map-view").then((module) => module.MapView), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-zinc-200" />,
});

export function MapPageClient({ destinations }: Props) {
  return <DynamicMapView destinations={destinations} />;
}

"use client";

import Link from "next/link";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import L from "leaflet";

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

const CATEGORY_COLORS: Record<string, string> = {
  beach: "#3B82F6",
  camp: "#16A34A",
  heritage: "#F59E0B",
  food: "#F97316",
  hike: "#EF4444",
};

function getMarkerColor(category: string | null) {
  if (!category) return "#6B7280";
  return CATEGORY_COLORS[category.toLowerCase()] ?? "#6B7280";
}

function createCategoryIcon(category: string | null) {
  const color = getMarkerColor(category);

  return L.divIcon({
    className: "",
    html: `<span style="display:block;width:16px;height:16px;border-radius:9999px;background:${color};border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,0.25);"></span>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -8],
  });
}

export function MapView({ destinations }: Props) {
  return (
    <MapContainer center={[33.8, 9.5]} zoom={6} scrollWheelZoom className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {destinations.map((destination) => (
        <Marker
          key={destination.id}
          position={[destination.lat, destination.lng]}
          icon={createCategoryIcon(destination.category)}
        >
          <Popup>
            <div className="space-y-1 text-sm">
              <p className="font-semibold text-[#1A1A1A]">{destination.name}</p>
              <p className="text-[#4a4a4a]">Safety score: {destination.safety_score ?? "N/A"}</p>
              <p className="text-[#4a4a4a]">Avg price: {destination.avg_price_tnd ?? "N/A"} TND</p>
              <Link href={`/destinations/${destination.id}`} className="text-[#00A86B] underline">
                View details
              </Link>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}

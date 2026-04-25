"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type Place = {
  id: string;
  name: string;
  category: string | null;
  lat: number;
  lng: number;
  safety_score: number | null;
  avg_price_tnd: number | null;
};

type Props = { places: Place[] };

export function MapClient({ places }: Props) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mapRef.current || !containerRef.current) return;

    mapRef.current = L.map(containerRef.current).setView([33.8, 9.5], 6);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap",
    }).addTo(mapRef.current);

    places.forEach((place) => {
      if (place.lat == null || place.lng == null) return;

      const category = place.category?.toLowerCase();
      const color =
        category === "beach"
          ? "#0ea5e9"
          : category === "camp"
            ? "#22c55e"
            : category === "heritage"
              ? "#f59e0b"
              : category === "food"
                ? "#f97316"
                : category === "hike"
                  ? "#f43f5e"
                  : "#00A86B";

      L.circleMarker([place.lat, place.lng], {
        radius: 10,
        fillColor: color,
        color: "#fff",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.9,
      })
        .bindPopup(`
          <div style="min-width:160px">
            <p style="font-weight:600;margin-bottom:4px">${place.name}</p>
            <p style="font-size:12px;color:#666">
              Safety: ${place.safety_score ?? "N/A"}/5
            </p>
            <p style="font-size:12px;color:#666">
              ${place.avg_price_tnd ? place.avg_price_tnd + " TND" : "Price N/A"}
            </p>
            <a href="/destinations/${place.id}" 
               style="display:block;margin-top:6px;color:#00A86B;font-size:12px;font-weight:600">
              View →
            </a>
          </div>
        `)
        .addTo(mapRef.current!);
    });

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [places]);

  return <div ref={containerRef} className="h-full w-full" />;
}

"use client";

import { updateDestinationAction } from "@/app/admin/actions";

type Destination = {
  id: string;
  name: string;
  region: string | null;
  category: string | null;
  description: string | null;
  safety_note: string | null;
  safety_score: number | null;
  avg_price_tnd: number | null;
  lat: number | null;
  lng: number | null;
  is_verified: boolean | null;
  status: string | null;
};

type EditDestinationFormProps = {
  destination: Destination;
};

function formatNumber(value: number | null) {
  return value === null ? "" : String(value);
}

function formatText(value: string | null) {
  return value ?? "";
}

export default function EditDestinationForm({ destination }: EditDestinationFormProps) {
  const handleExtractCoordinates = () => {
    const mapsLinkInput = document.querySelector('input[name="maps_link"]') as HTMLInputElement | null;
    const latInput = document.querySelector('input[name="lat"]') as HTMLInputElement | null;
    const lngInput = document.querySelector('input[name="lng"]') as HTMLInputElement | null;

    if (!mapsLinkInput || !latInput || !lngInput) {
      alert("Could not find required input fields");
      return;
    }

    const mapsLink = mapsLinkInput.value;
    if (!mapsLink.trim()) {
      alert("Please enter a maps link first");
      return;
    }

    // Try to extract coordinates from various Google Maps URL formats
    let lat: number | null = null;
    let lng: number | null = null;

    // Format 1: @lat,lng
    const atMatch = mapsLink.match(/@([-\d.]+),([-\d.]+)/);
    if (atMatch) {
      lat = parseFloat(atMatch[1]);
      lng = parseFloat(atMatch[2]);
    }

    // Format 2: ?q=lat,lng
    if (!lat || !lng) {
      const qMatch = mapsLink.match(/[?&]q=([-\d.]+),([-\d.]+)/);
      if (qMatch) {
        lat = parseFloat(qMatch[1]);
        lng = parseFloat(qMatch[2]);
      }
    }

    // Format 3: ll=lat,lng
    if (!lat || !lng) {
      const llMatch = mapsLink.match(/[?&]ll=([-\d.]+),([-\d.]+)/);
      if (llMatch) {
        lat = parseFloat(llMatch[1]);
        lng = parseFloat(llMatch[2]);
      }
    }

    if (lat !== null && lng !== null && isFinite(lat) && isFinite(lng)) {
      latInput.value = lat.toString();
      lngInput.value = lng.toString();
      alert(`Coordinates extracted: ${lat}, ${lng}`);
    } else {
      alert("Could not extract valid coordinates from the maps link. Make sure it contains lat,lng values.");
    }
  };

  return (
    <form action={updateDestinationAction.bind(null, destination.id)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 text-sm font-medium text-[#17323a]">
          <span>Name</span>
          <input name="name" defaultValue={destination.name} className="w-full rounded-2xl border border-black/15 px-4 py-3 outline-none ring-0 focus:border-[#006a6a]" />
        </label>

        <label className="space-y-2 text-sm font-medium text-[#17323a]">
          <span>Region</span>
          <input name="region" defaultValue={formatText(destination.region)} className="w-full rounded-2xl border border-black/15 px-4 py-3 outline-none ring-0 focus:border-[#006a6a]" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 text-sm font-medium text-[#17323a]">
          <span>Category</span>
          <input name="category" defaultValue={formatText(destination.category)} className="w-full rounded-2xl border border-black/15 px-4 py-3 outline-none ring-0 focus:border-[#006a6a]" />
        </label>

        <label className="space-y-2 text-sm font-medium text-[#17323a]">
          <span>Status</span>
          <select name="status" defaultValue={destination.status ?? "pending"} className="w-full rounded-2xl border border-black/15 px-4 py-3 outline-none ring-0 focus:border-[#006a6a]">
            <option value="pending">pending</option>
            <option value="under_review">under_review</option>
            <option value="live">live</option>
            <option value="rejected">rejected</option>
          </select>
        </label>
      </div>

      <label className="space-y-2 text-sm font-medium text-[#17323a]">
        <span>Description</span>
        <textarea name="description" defaultValue={formatText(destination.description)} rows={5} className="w-full rounded-2xl border border-black/15 px-4 py-3 outline-none ring-0 focus:border-[#006a6a]" />
      </label>

      <label className="space-y-2 text-sm font-medium text-[#17323a]">
        <span>Safety note</span>
        <textarea name="safety_note" defaultValue={formatText(destination.safety_note)} rows={3} className="w-full rounded-2xl border border-black/15 px-4 py-3 outline-none ring-0 focus:border-[#006a6a]" />
      </label>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="space-y-2 text-sm font-medium text-[#17323a]">
          <span>Safety score</span>
          <input type="number" step="1" name="safety_score" defaultValue={formatNumber(destination.safety_score)} className="w-full rounded-2xl border border-black/15 px-4 py-3 outline-none ring-0 focus:border-[#006a6a]" />
        </label>

        <label className="space-y-2 text-sm font-medium text-[#17323a]">
          <span>Avg price TND</span>
          <input type="number" step="0.01" name="avg_price_tnd" defaultValue={formatNumber(destination.avg_price_tnd)} className="w-full rounded-2xl border border-black/15 px-4 py-3 outline-none ring-0 focus:border-[#006a6a]" />
        </label>

        <label className="space-y-2 text-sm font-medium text-[#17323a]">
          <span>Latitude</span>
          <input type="number" step="0.000001" name="lat" defaultValue={formatNumber(destination.lat)} className="w-full rounded-2xl border border-black/15 px-4 py-3 outline-none ring-0 focus:border-[#006a6a]" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 text-sm font-medium text-[#17323a]">
          <span>Longitude</span>
          <input type="number" step="0.000001" name="lng" defaultValue={formatNumber(destination.lng)} className="w-full rounded-2xl border border-black/15 px-4 py-3 outline-none ring-0 focus:border-[#006a6a]" />
        </label>

        <label className="flex items-center gap-3 rounded-2xl border border-black/15 px-4 py-3 text-sm font-medium text-[#17323a]">
          <input type="checkbox" name="is_verified" defaultChecked={Boolean(destination.is_verified)} className="h-4 w-4 rounded border-black/20" />
          Verified
        </label>
      </div>

      <label className="space-y-2 text-sm font-medium text-[#17323a]">
        <span>Google Maps Link</span>
        <div className="flex gap-2">
          <input
            type="text"
            name="maps_link"
            placeholder="Paste a Google Maps link here..."
            className="flex-1 rounded-2xl border border-black/15 px-4 py-3 outline-none ring-0 focus:border-[#006a6a]"
          />
          <button
            type="button"
            onClick={handleExtractCoordinates}
            className="whitespace-nowrap rounded-2xl bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 active:bg-blue-800"
          >
            Extract coordinates
          </button>
        </div>
      </label>

      <div className="flex flex-wrap gap-3 pt-2">
        <button type="submit" className="rounded-full bg-[#17323a] px-5 py-2.5 font-semibold text-white hover:bg-[#0f262d]">
          Save changes
        </button>
        <a href="/admin?tab=places" className="rounded-full bg-zinc-100 px-5 py-2.5 font-semibold text-zinc-800 hover:bg-zinc-200">
          Back to admin
        </a>
      </div>
    </form>
  );
}

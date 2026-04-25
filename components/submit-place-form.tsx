"use client";

import { FormEvent, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase";
import { ToastMessage } from "@/components/toast-message";

type Props = {
  userId: string;
};

const REGIONS = [
  "Ariana", "Béja", "Ben Arous", "Bizerte", "Gabès", "Gafsa",
  "Jendouba", "Kairouan", "Kasserine", "Kebili", "Le Kef", "Mahdia",
  "Manouba", "Medenine", "Monastir", "Nabeul", "Sfax", "Sidi Bouzid",
  "Siliana", "Sousse", "Tataouine", "Tozeur", "Tunis", "Zaghouan",
];
const CATEGORIES = ["beach", "camp", "heritage", "food", "hike"];

export function SubmitPlaceForm({ userId }: Props) {
  const [name, setName] = useState("");
  const [region, setRegion] = useState("Ariana");
  const [category, setCategory] = useState("beach");
  const [description, setDescription] = useState("");
  const [avgPriceTnd, setAvgPriceTnd] = useState("");
  const [safetyNote, setSafetyNote] = useState("");
  const [delegation, setDelegation] = useState("");
  const [mapsLink, setMapsLink] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setStatus(null);

    const supabase = createSupabaseBrowserClient();

    const { data: destinationData, error: destinationError } = await supabase
      .from("destinations")
      .insert(
        {
          name,
          region,
          category,
          description,
          avg_price_tnd: avgPriceTnd ? Number(avgPriceTnd) : null,
          safety_note: safetyNote || null,
          delegation: delegation || null,
          maps_link: mapsLink || null,
          status: "draft",
          is_verified: false,
          submitted_by: userId,
        } as never,
      )
      .select("id")
      .single();

    if (destinationError || !destinationData) {
      setStatus("Unable to submit right now. Please try again.");
      setSubmitting(false);
      return;
    }

    if (imageFile) {
      const fileExt = imageFile.name.split(".").pop() || "jpg";
      const filePath = `${userId}/${destinationData.id}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage.from("place-images").upload(filePath, imageFile, {
        upsert: false,
      });

      if (!uploadError) {
        const { data: publicUrlData } = supabase.storage.from("place-images").getPublicUrl(filePath);

        await supabase.from("place_images").insert({
          destination_id: destinationData.id,
          url: publicUrlData.publicUrl,
          display_order: 1,
        });
      }
    }

    setStatus("Thanks! We'll review within 48h.");
    setSubmitting(false);
    setName("");
    setDescription("");
    setAvgPriceTnd("");
    setSafetyNote("");
    setDelegation("");
    setMapsLink("");
    setImageFile(null);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
      <input
        required
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Place name"
        className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
      />

      <select value={region} onChange={(event) => setRegion(event.target.value)} className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm">
        {REGIONS.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <select
        value={category}
        onChange={(event) => setCategory(event.target.value)}
        className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
      >
        {CATEGORIES.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <textarea
        required
        rows={4}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Description"
        className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
      />

      <input
        type="number"
        min={0}
        value={avgPriceTnd}
        onChange={(event) => setAvgPriceTnd(event.target.value)}
        placeholder="Average price (TND)"
        className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
      />

      <textarea
        rows={2}
        value={safetyNote}
        onChange={(event) => setSafetyNote(event.target.value)}
        placeholder="Safety note"
        className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
      />

      <input
        type="text"
        value={delegation}
        onChange={(event) => setDelegation(event.target.value)}
        placeholder="Delegation (e.g. Sidi Bou Said)"
        className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
      />
      <div>
        <input
          type="url"
          value={mapsLink}
          onChange={(event) => setMapsLink(event.target.value)}
          placeholder="Google Maps link"
          className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
        />
        <p className="mt-1 px-1 text-xs text-[#888]">
          Open Google Maps → Share → Copy link
        </p>
      </div>

      <input
        type="file"
        accept="image/*"
        onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
        className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
      />

      <button
        type="submit"
        disabled={submitting}
        className="rounded-xl bg-[#00A86B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#007a4f]"
      >
        {submitting ? "Submitting..." : "Submit place"}
      </button>

      {status ? <ToastMessage tone="success" message={status} /> : null}
    </form>
  );
}

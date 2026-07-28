"use client";

import { FormEvent, useEffect, useState } from "react";
import { Camera, ChevronDown, ImagePlus } from "lucide-react";
import { ToastMessage } from "@/components/toast-message";
import { submitPlaceAction } from "@/app/submit/actions";
import { CATEGORIES, GOVERNORATES } from "@/lib/constants";

export function SubmitPlaceForm() {
  const [name, setName] = useState("");
  const [region, setRegion] = useState("Tunis");
  const [category, setCategory] = useState("beach");
  const [description, setDescription] = useState("");
  const [avgPriceTnd, setAvgPriceTnd] = useState("");
  const [safetyNote, setSafetyNote] = useState("");
  const [delegation, setDelegation] = useState("");
  const [mapsLink, setMapsLink] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [showMore, setShowMore] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  // Keep an object-URL preview of the chosen photo and clean it up.
  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  function resetForm() {
    setName("");
    setDescription("");
    setAvgPriceTnd("");
    setSafetyNote("");
    setDelegation("");
    setMapsLink("");
    setImageFile(null);
    setShowMore(false);
    setFileInputKey((value) => value + 1);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setStatus(null);

    const formData = new FormData();
    formData.append("name", name);
    formData.append("region", region);
    formData.append("category", category);
    formData.append("description", description);
    formData.append("avg_price_tnd", avgPriceTnd);
    formData.append("safety_note", safetyNote);
    formData.append("delegation", delegation);
    formData.append("maps_link", mapsLink);

    if (imageFile) {
      formData.append("image", imageFile);
    }

    const result = await submitPlaceAction(formData);
    setStatus(result.message);

    if (result.success) {
      resetForm();
    }

    setSubmitting(false);
  }

  const canSubmit = name.trim().length > 0 && description.trim().length > 0 && !submitting;

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {/* Photo — the hero of the post */}
      <label
        htmlFor="place-photo"
        className="group relative flex aspect-[4/3] w-full cursor-pointer items-center justify-center overflow-hidden rounded-3xl border border-dashed border-black/20 bg-[#f7f4ef] transition hover:border-[#00A86B]"
      >
        {previewUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewUrl} alt="Selected place" className="h-full w-full object-cover" />
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
              <Camera size={14} /> Change photo
            </span>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 text-center text-[#7a7a7a]">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#00A86B]/10 text-[#00A86B] transition group-hover:bg-[#00A86B]/15">
              <ImagePlus size={26} />
            </span>
            <span className="text-sm font-medium text-[#1A1A1A]">Add a photo</span>
            <span className="text-xs">A great shot is what makes people tap.</span>
          </div>
        )}
        <input
          id="place-photo"
          key={fileInputKey}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
          className="sr-only"
        />
      </label>

      {/* Name */}
      <input
        required
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="What's this place called?"
        className="w-full rounded-2xl border border-black/15 bg-white px-4 py-3 text-base font-medium outline-none transition focus:border-[#00A86B] focus:ring-2 focus:ring-[#00A86B]/20"
      />

      {/* Category chips */}
      <div className="space-y-2">
        <p className="px-1 text-sm font-medium text-[#4a4a4a]">Category</p>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((item) => {
            const active = category === item.key;
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(item.key)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition ${
                  active
                    ? "border-[#00A86B] bg-[#00A86B] text-white"
                    : "border-black/15 bg-white text-[#1A1A1A] hover:border-[#00A86B]/50"
                }`}
              >
                <span>{item.emoji}</span>
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Region */}
      <div className="space-y-2">
        <p className="px-1 text-sm font-medium text-[#4a4a4a]">Region</p>
        <div className="relative">
          <select
            value={region}
            onChange={(event) => setRegion(event.target.value)}
            className="w-full appearance-none rounded-2xl border border-black/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#00A86B] focus:ring-2 focus:ring-[#00A86B]/20"
          >
            {GOVERNORATES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <ChevronDown size={18} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#7a7a7a]" />
        </div>
      </div>

      {/* Description */}
      <textarea
        required
        rows={4}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="What makes it special? What should people know before they go?"
        className="w-full rounded-2xl border border-black/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#00A86B] focus:ring-2 focus:ring-[#00A86B]/20"
      />

      {/* Optional extras — collapsed by default so the form doesn't feel like a wall */}
      <div className="rounded-2xl border border-black/10 bg-white">
        <button
          type="button"
          onClick={() => setShowMore((value) => !value)}
          className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-[#1A1A1A]"
        >
          Add more details <span className="text-xs font-normal text-[#7a7a7a]">Price · safety · location (optional)</span>
          <ChevronDown size={18} className={`text-[#7a7a7a] transition ${showMore ? "rotate-180" : ""}`} />
        </button>

        {showMore ? (
          <div className="space-y-3 border-t border-black/10 p-4">
            <input
              type="number"
              min={0}
              value={avgPriceTnd}
              onChange={(event) => setAvgPriceTnd(event.target.value)}
              placeholder="Average price (TND)"
              className="w-full rounded-xl border border-black/15 px-3 py-2 text-sm outline-none focus:border-[#00A86B]"
            />
            <textarea
              rows={2}
              value={safetyNote}
              onChange={(event) => setSafetyNote(event.target.value)}
              placeholder="Safety note — anything travelers should watch for?"
              className="w-full rounded-xl border border-black/15 px-3 py-2 text-sm outline-none focus:border-[#00A86B]"
            />
            <input
              type="text"
              value={delegation}
              onChange={(event) => setDelegation(event.target.value)}
              placeholder="Delegation (e.g. Sidi Bou Said)"
              className="w-full rounded-xl border border-black/15 px-3 py-2 text-sm outline-none focus:border-[#00A86B]"
            />
            <div>
              <input
                type="url"
                value={mapsLink}
                onChange={(event) => setMapsLink(event.target.value)}
                placeholder="Google Maps link"
                className="w-full rounded-xl border border-black/15 px-3 py-2 text-sm outline-none focus:border-[#00A86B]"
              />
              <p className="mt-1 px-1 text-xs text-[#888]">Open Google Maps → Share → Copy link</p>
            </div>
          </div>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
        className="w-full rounded-2xl bg-[#00A86B] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#007a4f] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? "Posting..." : "Post this place"}
      </button>

      {status ? <ToastMessage tone="success" message={status} /> : null}
    </form>
  );
}

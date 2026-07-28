"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

// Opens the native share sheet (Story, WhatsApp, ...) on mobile; falls back to
// copy-link on desktop. The shared link unfurls into the branded OG card.
export function ShareSpotButton({
  id,
  name,
  region,
}: {
  id: string;
  name: string;
  region: string | null;
}) {
  const [copied, setCopied] = useState(false);

  async function onShare() {
    const url = `${window.location.origin}/destinations/${id}`;
    const shareData = {
      title: `${name} — GoTounes`,
      text: `${name}${region ? ` in ${region}` : ""} — found on GoTounes 🇹🇳`,
      url,
    };

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share(shareData);
      } catch {
        // user dismissed the share sheet — nothing to do
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable — ignore
    }
  }

  return (
    <button
      type="button"
      onClick={onShare}
      className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-white px-4 py-2 text-sm font-medium text-[#1A1A1A] transition hover:border-[#00A86B] hover:text-[#00A86B]"
    >
      {copied ? (
        <>
          <Check size={16} /> Link copied
        </>
      ) : (
        <>
          <Share2 size={16} /> Share
        </>
      )}
    </button>
  );
}

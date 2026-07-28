import { ImageResponse } from "next/og";
import { getDestinationDetailById } from "@/lib/data";

// Branded share card shown when a spot link is posted to WhatsApp, Instagram,
// Twitter, iMessage, etc. Rendered on demand from the destination's data.
export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "GoTounes — Discover Tunisia. Safely.";

export default async function OgImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const detail = await getDestinationDetailById(id);
  const d = detail?.destination;

  const name = d?.name ?? "Discover Tunisia";
  const region = (d?.region ?? "Tunisia").toUpperCase();
  const image = d?.image_url || null;
  const verified = d?.is_verified ?? false;
  const safety = d?.safety_score ?? null;
  const price = d?.avg_price_tnd ?? null;

  const chip = {
    display: "flex",
    alignItems: "center",
    padding: "8px 18px",
    borderRadius: 999,
    fontSize: 24,
    fontWeight: 600,
  } as const;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: "#0d2b1e",
          fontFamily: "sans-serif",
        }}
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            width={1200}
            height={630}
            style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, objectFit: "cover" }}
            alt=""
          />
        ) : null}

        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            backgroundImage:
              "linear-gradient(180deg, rgba(13,43,30,0.15) 0%, rgba(13,43,30,0.55) 45%, rgba(5,20,14,0.92) 100%)",
          }}
        />

        <div style={{ position: "absolute", top: 40, left: 48, display: "flex", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              width: 46,
              height: 46,
              borderRadius: 12,
              backgroundColor: "#00A86B",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
              marginRight: 14,
            }}
          >
            📍
          </div>
          <div style={{ display: "flex", color: "#ffffff", fontSize: 32, fontWeight: 700 }}>GoTounes</div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 48,
            right: 48,
            bottom: 46,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ display: "flex", color: "#7CE0B0", fontSize: 24, fontWeight: 600, letterSpacing: "4px", marginBottom: 14 }}>
            {region}
          </div>
          <div style={{ display: "flex", color: "#ffffff", fontSize: 70, fontWeight: 800, lineHeight: 1.05, marginBottom: 22 }}>
            {name}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            {verified ? <div style={{ ...chip, backgroundColor: "#dcf7ea", color: "#0f7a4b" }}>✓ Verified</div> : null}
            {safety !== null ? <div style={{ ...chip, backgroundColor: "rgba(255,255,255,0.15)", color: "#ffffff" }}>🛡 Safety {safety}</div> : null}
            {price !== null ? <div style={{ ...chip, backgroundColor: "rgba(255,255,255,0.15)", color: "#ffffff" }}>{price} TND</div> : null}
          </div>
          <div style={{ display: "flex", color: "rgba(255,255,255,0.82)", fontSize: 24 }}>Discover Tunisia. Safely.</div>
        </div>
      </div>
    ),
    { ...size },
  );
}

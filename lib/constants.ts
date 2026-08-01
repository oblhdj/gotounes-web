// ── Site ──────────────────────────────────────────────────────────────
// Canonical public origin, used for sitemap, robots and share-card URLs.
// Override with NEXT_PUBLIC_SITE_URL for preview deployments.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://gotounes.me"
).replace(/\/+$/, "");

// ── Regions ───────────────────────────────────────────────────────────
// The 24 Tunisian governorates — the canonical list used when submitting a place.
export const GOVERNORATES = [
  "Ariana", "Béja", "Ben Arous", "Bizerte", "Gabès", "Gafsa",
  "Jendouba", "Kairouan", "Kasserine", "Kebili", "Le Kef", "Mahdia",
  "Manouba", "Medenine", "Monastir", "Nabeul", "Sfax", "Sidi Bouzid",
  "Siliana", "Sousse", "Tataouine", "Tozeur", "Tunis", "Zaghouan",
] as const;

// A shorter curated list of well-known destinations, used for quick filtering
// on Explore. (Note: intentionally not the full governorate list.)
export const POPULAR_REGIONS = ["Tunis", "Sfax", "Sousse", "Djerba", "Tozeur", "Kairouan"] as const;

// ── Categories ────────────────────────────────────────────────────────
export const CATEGORIES = [
  { key: "beach", label: "Beach", emoji: "🏖️", chipClass: "bg-sky-100 text-sky-700" },
  { key: "camp", label: "Camp", emoji: "⛺", chipClass: "bg-emerald-100 text-emerald-700" },
  { key: "heritage", label: "Heritage", emoji: "🏛️", chipClass: "bg-amber-100 text-amber-700" },
  { key: "food", label: "Food", emoji: "🍽️", chipClass: "bg-orange-100 text-orange-700" },
  { key: "hike", label: "Hike", emoji: "🥾", chipClass: "bg-rose-100 text-rose-700" },
] as const;

export const CATEGORY_KEYS = CATEGORIES.map((c) => c.key) as ReadonlyArray<string>;

// Explore/home filter options include an "all" pseudo-category.
export const CATEGORY_FILTER_OPTIONS = ["all", "beach", "camp", "heritage", "food", "hike"] as const;

const CATEGORY_CHIP_CLASS: Record<string, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.key, c.chipClass]),
);

const NEUTRAL_CHIP = "bg-zinc-100 text-zinc-700";

export function categoryChipClass(category: string | null): string {
  if (!category) return NEUTRAL_CHIP;
  return CATEGORY_CHIP_CLASS[category.toLowerCase()] ?? NEUTRAL_CHIP;
}

// ── Submissions ───────────────────────────────────────────────────────
// A user may submit at most this many places per rolling 24h window.
export const DAILY_SUBMISSION_LIMIT = 10;

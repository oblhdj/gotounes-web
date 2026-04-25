"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Props = {
  initialQuery: string;
  category: string;
};

export function HomeSearchControls({ initialQuery, category }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(initialQuery);
  const searchParamsValue = searchParams.toString();

  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParamsValue);

      if (query.trim()) {
        params.set("q", query.trim());
      } else {
        params.delete("q");
      }

      if (category && category !== "all") {
        params.set("category", category);
      } else {
        params.delete("category");
      }

      const next = params.toString();
      const href = next ? `${pathname}?${next}` : pathname;
      router.replace(href);
    }, 350);

    return () => clearTimeout(timer);
  }, [query, category, pathname, router, searchParamsValue]);

  return (
    <div className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
      <label htmlFor="home-search" className="mb-2 block text-sm font-medium text-[#1A1A1A]">
        Search by place name or region
      </label>
      <input
        id="home-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Try Sidi Bou Said or Djerba"
        className="w-full rounded-xl border border-black/20 px-4 py-2 text-sm text-[#1A1A1A] outline-none ring-[#00A86B] transition focus:ring placeholder:text-[#999]"
      />
    </div>
  );
}

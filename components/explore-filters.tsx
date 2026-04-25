"use client";

import Link from "next/link";

type Props = {
  selectedRegion: string;
  selectedCategories: string[];
  minSafetyScore: number;
  sort: "top_rated" | "newest";
};

const REGIONS = ["Tunis", "Sfax", "Sousse", "Djerba", "Tozeur", "Kairouan"];
const CATEGORIES = ["beach", "camp", "heritage", "food", "hike"];

export function ExploreFilters({ selectedRegion, selectedCategories, minSafetyScore, sort }: Props) {
  return (
    <>
      <aside className="hidden rounded-2xl border border-black/10 bg-white p-4 shadow-sm lg:block lg:sticky lg:top-24 lg:h-fit">
        <FilterForm
          selectedRegion={selectedRegion}
          selectedCategories={selectedCategories}
          minSafetyScore={minSafetyScore}
          sort={sort}
        />
      </aside>

      <details className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm lg:hidden">
        <summary className="cursor-pointer font-semibold text-[#1A1A1A]">Filters & Sort</summary>
        <div className="mt-4">
          <FilterForm
            selectedRegion={selectedRegion}
            selectedCategories={selectedCategories}
            minSafetyScore={minSafetyScore}
            sort={sort}
          />
        </div>
      </details>
    </>
  );
}

type FilterFormProps = {
  selectedRegion: string;
  selectedCategories: string[];
  minSafetyScore: number;
  sort: "top_rated" | "newest";
};

function FilterForm({ selectedRegion, selectedCategories, minSafetyScore, sort }: FilterFormProps) {
  return (
    <form action="/explore" className="space-y-4">
      <div>
        <label htmlFor="region" className="mb-2 block text-sm font-medium text-[#1A1A1A]">
          Region
        </label>
        <select
          id="region"
          name="region"
          defaultValue={selectedRegion}
          className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
        >
          <option value="all">All regions</option>
          {REGIONS.map((region) => (
            <option key={region} value={region}>
              {region}
            </option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-[#1A1A1A]">Category</legend>
        <div className="space-y-2">
          {CATEGORIES.map((category) => (
            <label key={category} className="flex items-center gap-2 text-sm capitalize text-[#1A1A1A]">
              <input
                type="checkbox"
                name="category"
                value={category}
                defaultChecked={selectedCategories.includes(category)}
                className="h-4 w-4 rounded border-black/30"
              />
              {category}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="minSafety" className="mb-2 block text-sm font-medium text-[#1A1A1A]">
          Min safety score: {minSafetyScore}
        </label>
        <input
          id="minSafety"
          name="minSafety"
          type="range"
          min={1}
          max={5}
          step={1}
          defaultValue={minSafetyScore}
          className="w-full accent-[#00A86B]"
        />
      </div>

      <div>
        <label htmlFor="sort" className="mb-2 block text-sm font-medium text-[#1A1A1A]">
          Sort
        </label>
        <select
          id="sort"
          name="sort"
          defaultValue={sort}
          className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
        >
          <option value="top_rated">Top Rated</option>
          <option value="newest">Newest</option>
        </select>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="submit"
          className="rounded-xl bg-[#00A86B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#007a4f]"
        >
          Apply
        </button>
        <Link href="/explore" className="rounded-xl border border-black/20 px-4 py-2 text-sm text-[#1A1A1A]">
          Reset
        </Link>
      </div>
    </form>
  );
}

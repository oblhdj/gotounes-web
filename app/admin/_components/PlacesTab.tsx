import Link from "next/link";
import { deleteDestinationAction } from "../actions";
import { formatDate, statusClass } from "../helpers";
import type { DestinationRow } from "../types";
import { Pagination } from "./Pagination";

export function PlacesTab({
  places,
  submitterMap,
  page,
  count,
  totalPages,
}: {
  places: DestinationRow[];
  submitterMap: Map<string, string>;
  page: number;
  count: number;
  totalPages: number;
}) {
  return (
    <section className="space-y-4 rounded-3xl border border-black/10 bg-white/95 p-5 shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-[#17323a]">All Places</h2>
          <p className="text-sm text-zinc-600">All destinations, paginated 20 per page.</p>
        </div>
        <p className="text-sm text-zinc-600">Page {page} of {totalPages}</p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-black/10">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-zinc-50 text-zinc-600">
            <tr>
              <th className="px-4 py-3">Photo</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Region</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Submitter</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {places.length ? places.map((destination) => (
              <tr key={destination.id} className="align-top">
                <td className="px-4 py-3">
                  {destination.image_url ? (
                    <img src={destination.image_url} alt={destination.name} className="h-14 w-14 rounded-xl object-cover" />
                  ) : (
                    <div className="h-14 w-14 rounded-xl bg-zinc-200" />
                  )}
                </td>
                <td className="px-4 py-3 font-medium text-[#17323a]">{destination.name}</td>
                <td className="px-4 py-3 text-zinc-700">{destination.region || "-"}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusClass(destination.status)}`}>
                    {destination.status || "unknown"}
                  </span>
                </td>
                <td className="px-4 py-3 text-zinc-700">{destination.submitted_by ? submitterMap.get(destination.submitted_by) ?? destination.submitted_by : "-"}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <Link className="rounded-full bg-zinc-100 px-3 py-1.5 font-medium text-zinc-800 hover:bg-zinc-200" href={`/admin/places/${destination.id}/edit`}>
                      Edit
                    </Link>
                    <form action={deleteDestinationAction}>
                      <input type="hidden" name="id" value={destination.id} />
                      <button className="rounded-full bg-rose-100 px-3 py-1.5 font-medium text-rose-800 hover:bg-rose-200" type="submit">
                        Delete
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td className="px-4 py-8 text-center text-zinc-500" colSpan={6}>No places found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination tab="places" page={page} count={count} totalPages={totalPages} />
    </section>
  );
}

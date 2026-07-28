import { approveDestinationAction, rejectDestinationAction } from "../actions";
import { formatDate } from "../helpers";
import type { DestinationRow } from "../types";

export function PendingTab({
  destinations,
  submitterMap,
}: {
  destinations: DestinationRow[];
  submitterMap: Map<string, string>;
}) {
  return (
    <section className="space-y-4 rounded-3xl border border-black/10 bg-white/95 p-5 shadow-sm">
      <div>
        <h2 className="text-2xl font-semibold text-[#17323a]">Pending Queue</h2>
        <p className="text-sm text-zinc-600">All destinations where status is pending.</p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-black/10">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-zinc-50 text-zinc-600">
            <tr>
              <th className="px-4 py-3">Photo</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Region</th>
              <th className="px-4 py-3">Submitted By</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {destinations.length ? destinations.map((destination) => (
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
                <td className="px-4 py-3 text-zinc-700">{destination.submitted_by ? submitterMap.get(destination.submitted_by) ?? destination.submitted_by : "-"}</td>
                <td className="px-4 py-3 text-zinc-600">{formatDate(destination.created_at)}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <form action={approveDestinationAction}>
                      <input type="hidden" name="id" value={destination.id} />
                      <button className="rounded-full bg-emerald-100 px-3 py-1.5 font-medium text-emerald-800 hover:bg-emerald-200" type="submit">
                        Approve
                      </button>
                    </form>
                    <form action={rejectDestinationAction}>
                      <input type="hidden" name="id" value={destination.id} />
                      <button className="rounded-full bg-rose-100 px-3 py-1.5 font-medium text-rose-800 hover:bg-rose-200" type="submit">
                        Reject
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td className="px-4 py-8 text-center text-zinc-500" colSpan={6}>
                  No pending destinations.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

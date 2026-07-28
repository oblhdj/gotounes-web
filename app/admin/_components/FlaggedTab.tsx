import { approveDestinationAction, dismissReportsAction, rejectDestinationAction } from "../actions";
import { formatDate, preview } from "../helpers";
import type { DestinationRow, ReportRow } from "../types";

export function FlaggedTab({
  destinations,
  submitterMap,
  reportsByDestination,
  reporterMap,
}: {
  destinations: DestinationRow[];
  submitterMap: Map<string, string>;
  reportsByDestination: Record<string, ReportRow[]>;
  reporterMap: Map<string, string>;
}) {
  return (
    <section className="space-y-4 rounded-3xl border border-black/10 bg-white/95 p-5 shadow-sm">
      <div>
        <h2 className="text-2xl font-semibold text-[#17323a]">Flagged</h2>
        <p className="text-sm text-zinc-600">All destinations where status is under_review, with every attached report.</p>
      </div>

      <div className="space-y-4">
        {destinations.length ? destinations.map((destination) => {
          const destinationReports = reportsByDestination[destination.id] ?? [];
          return (
            <article key={destination.id} className="rounded-2xl border border-black/10 bg-zinc-50 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-[#17323a]">{destination.name}</h3>
                  <p className="text-sm text-zinc-600">{destination.region || "-"}{destination.submitted_by ? ` · ${submitterMap.get(destination.submitted_by) ?? destination.submitted_by}` : ""}</p>
                </div>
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
                  <form action={dismissReportsAction}>
                    <input type="hidden" name="id" value={destination.id} />
                    <button className="rounded-full bg-sky-100 px-3 py-1.5 font-medium text-sky-800 hover:bg-sky-200" type="submit">
                      Dismiss reports
                    </button>
                  </form>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {destinationReports.length ? destinationReports.map((report) => (
                  <div key={report.id} className="rounded-xl border border-black/10 bg-white p-3 text-sm">
                    <div className="flex flex-wrap items-center gap-3 text-zinc-700">
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-800">{report.type}</span>
                      <span>Reporter: {report.user_id}{reporterMap.get(report.user_id) ? ` (${reporterMap.get(report.user_id)})` : ""}</span>
                      <span>{formatDate(report.created_at)}</span>
                    </div>
                    <p className="mt-2 text-zinc-600">{preview(report.note, 180)}</p>
                  </div>
                )) : (
                  <p className="rounded-xl border border-dashed border-black/10 bg-white px-4 py-6 text-sm text-zinc-500">No reports found for this place.</p>
                )}
              </div>
            </article>
          );
        }) : (
          <p className="rounded-2xl border border-dashed border-black/10 bg-zinc-50 px-4 py-8 text-center text-zinc-500">No flagged destinations.</p>
        )}
      </div>
    </section>
  );
}

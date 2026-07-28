import { notFound } from "next/navigation";
import { getAdminContext, getProfileDisplayNames } from "../../../data";
import EditDestinationForm from "@/components/edit-destination-form";

type EditPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditDestinationPage({ params }: EditPageProps) {
  const { id } = await params;
  const { supabase } = await getAdminContext();

  const { data: destination } = await supabase
    .from("destinations")
    .select("id, name, region, category, description, image_url, created_at, is_verified, safety_score, avg_price_tnd, status, submitted_by, lat, lng, safety_note, maps_link")
    .eq("id", id)
    .single();

  if (!destination) {
    notFound();
  }

  const submitterMap = await getProfileDisplayNames(supabase, destination.submitted_by ? [destination.submitted_by] : []);
  const submitterName = destination.submitted_by ? submitterMap.get(destination.submitted_by) ?? destination.submitted_by : "-";

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
      <section className="space-y-6 rounded-3xl border border-black/10 bg-white/95 p-6 shadow-sm">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">Admin edit</p>
          <h1 className="text-3xl font-semibold text-[#17323a]">Edit place</h1>
          <p className="text-sm text-zinc-600">Submitted by {submitterName}. Update the moderation and content fields below.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
          <EditDestinationForm destination={destination} />

          <aside className="space-y-4 rounded-3xl border border-black/10 bg-zinc-50 p-4">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">Preview</p>
              <p className="mt-1 text-lg font-semibold text-[#17323a]">{destination.name}</p>
            </div>

            {destination.image_url ? (
              <img src={destination.image_url} alt={destination.name} className="h-44 w-full rounded-2xl object-cover" />
            ) : (
              <div className="flex h-44 items-center justify-center rounded-2xl bg-zinc-200 text-zinc-500">No photo</div>
            )}

            <dl className="space-y-3 text-sm text-zinc-700">
              <div>
                <dt className="font-medium text-[#17323a]">Status</dt>
                <dd>{destination.status || "unknown"}</dd>
              </div>
              <div>
                <dt className="font-medium text-[#17323a]">Created</dt>
                <dd>{new Date(destination.created_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</dd>
              </div>
              <div>
                <dt className="font-medium text-[#17323a]">Verified</dt>
                <dd>{destination.is_verified ? "Yes" : "No"}</dd>
              </div>
              <div>
                <dt className="font-medium text-[#17323a]">Submitter</dt>
                <dd>{submitterName}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>
    </main>
  );
}
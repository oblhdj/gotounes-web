import { redirect } from "next/navigation";
import { DestinationCard } from "@/components/destination-card";
import { ProfileInlineEditor } from "@/components/profile-inline-editor";
import { SignOutButton } from "@/components/sign-out-button";
import { getCurrentUser, getProfileDashboard } from "@/lib/data";

function statusBadgeClass(status: string | null) {
  if (status === "live") return "bg-[#dcf7ea] text-[#0f7a4b]";
  if (status === "review") return "bg-[#fff0d6] text-[#a86800]";
  return "bg-zinc-100 text-[#444]";
}

export default async function ProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth");
  }

  const dashboard = await getProfileDashboard(user.id);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#00A86B] text-2xl font-bold text-white">
            {(dashboard.profile?.display_name || user.email || "?").slice(0, 1).toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-semibold text-[#1A1A1A]">
              {dashboard.profile?.display_name || user.email?.split("@")[0]}
            </h1>
            <p className="text-sm text-[#4a4a4a]">{user.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-[#1A1A1A]">{dashboard.submitted.length}</p>
            <p className="text-xs text-[#666]">Submitted</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-[#1A1A1A]">{dashboard.favorites.length}</p>
            <p className="text-xs text-[#666]">Saved</p>
          </div>
          <SignOutButton />
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        <ProfileInlineEditor userId={user.id} email={user.email ?? ""} profile={dashboard.profile} />

        <section className="space-y-3 rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
          <h2 className="text-xl font-semibold text-[#1A1A1A]">Submitted destinations</h2>
          {dashboard.submitted.length ? (
            <ul className="space-y-2">
              {dashboard.submitted.map((item) => (
                <li key={item.id} className="flex items-center justify-between rounded-xl border border-black/10 px-3 py-2">
                  <span className="font-medium text-[#1A1A1A]">{item.name}</span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusBadgeClass(item.status)}`}>
                    {item.status || "draft"}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#555]">You have not submitted any places yet.</p>
          )}
        </section>
      </div>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold text-[#1A1A1A]">Saved places</h2>
        {dashboard.favorites.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dashboard.favorites.map((destination) => (
              <DestinationCard
                key={destination.id}
                id={destination.id}
                name={destination.name}
                region={destination.region}
                category={destination.category}
                image_url={destination.image_url}
                is_verified={destination.is_verified}
                safety_score={destination.safety_score}
                avg_price_tnd={destination.avg_price_tnd}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-black/10 bg-white px-4 py-6 text-center text-[#555]">
            No saved places yet — explore Tunisia and save places you want to visit.
          </p>
        )}
      </section>
    </main>
  );
}

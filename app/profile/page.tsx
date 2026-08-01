import { redirect } from "next/navigation";
import { DestinationCard } from "@/components/destination-card";
import { ProfileInlineEditor } from "@/components/profile-inline-editor";
import { SignOutButton } from "@/components/sign-out-button";
import { getCurrentUser, getProfileDashboard } from "@/lib/data";

function statusBadgeClass(status: string | null) {
  if (status === "live") return "bg-[#dcf7ea] text-[#0f7a4b]";
  if (status === "pending" || status === "under_review") return "bg-[#fff0d6] text-[#a86800]";
  if (status === "rejected") return "bg-[#fde2e2] text-[#b42318]";
  return "bg-zinc-100 text-[#444]";
}

function statusLabel(status: string | null) {
  return status || "pending";
}

export default async function ProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth");
  }

  const dashboard = await getProfileDashboard(user.id);
  const displayName = dashboard.profile?.display_name || user.email?.split("@")[0] || "Traveler";
  const location = dashboard.profile?.location || "Add your location";
  const bio = dashboard.profile?.bio || "";
  const avatarUrl = dashboard.profile?.avatar_url || "";
  const avatarInitial = (displayName || user.email || "?").slice(0, 1).toUpperCase();
  const missingFields = [
    !dashboard.profile?.display_name,
    !dashboard.profile?.bio,
    !dashboard.profile?.location,
    !dashboard.profile?.avatar_url,
  ].filter(Boolean).length;

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <section className="rounded-[32px] border border-black/10 bg-white px-5 py-8 shadow-sm sm:px-8">
        <div className="flex flex-col items-center text-center">
          <label htmlFor="profile-avatar-upload" className="group relative cursor-pointer">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_top,rgba(0,168,107,0.18),transparent_65%)] blur-2xl" />
              <div className="relative flex h-40 w-40 items-center justify-center overflow-hidden rounded-full border border-black/5 bg-[#f3efe6] shadow-[0_20px_45px_rgba(0,0,0,0.08)]">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={displayName} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-5xl font-semibold text-[#8b5a2b]">{avatarInitial}</span>
                )}
              </div>
              <div className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-[#00A86B] text-white shadow-md transition group-hover:scale-105">
                <span className="text-lg">+</span>
              </div>
            </div>
          </label>

          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-[#1A1A1A] sm:text-4xl">
            {displayName}
          </h1>
          <p className="mt-2 text-base text-[#5f5f5f]">{user.email}</p>
          {dashboard.profile?.location ? (
            <p className="mt-2 text-sm text-[#7a7a7a]">{location}</p>
          ) : (
            <a
              href="#edit-profile"
              className="mt-2 text-sm text-[#7a7a7a] underline-offset-4 hover:text-[#8b5a2b] hover:underline"
            >
              Add your location
            </a>
          )}
          {bio ? (
            <p className="mt-4 max-w-2xl text-sm italic leading-6 text-[#6c625a] sm:text-base">{bio}</p>
          ) : (
            <p className="mt-4 text-sm italic text-[#8a8178]">Tell travelers a little about you.</p>
          )}

          {missingFields ? (
            <a
              href="#edit-profile"
              className="mt-3 text-sm text-[#8b5a2b] underline-offset-4 hover:underline"
            >
              Complete your profile ({missingFields} {missingFields === 1 ? "item" : "items"} left) →
            </a>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <div className="rounded-full border border-black/10 bg-[#faf7f2] px-5 py-3 text-center">
              <p className="text-2xl font-semibold text-[#1A1A1A]">{dashboard.submitted.length}</p>
              <p className="text-xs font-medium uppercase tracking-wide text-[#6b6b6b]">Submitted</p>
            </div>
            <div className="rounded-full border border-black/10 bg-[#faf7f2] px-5 py-3 text-center">
              <p className="text-2xl font-semibold text-[#1A1A1A]">{dashboard.favorites.length}</p>
              <p className="text-xs font-medium uppercase tracking-wide text-[#6b6b6b]">Saved</p>
            </div>
          </div>
        </div>
      </section>

      <div id="edit-profile" className="scroll-mt-24">
        <ProfileInlineEditor
          userId={user.id}
          email={user.email ?? ""}
          profile={dashboard.profile}
          avatarInputId="profile-avatar-upload"
        />
      </div>

      <section className="space-y-4 rounded-[28px] border border-black/10 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-[#1A1A1A]">My Submissions</h2>
            <p className="text-sm text-[#666]">Your latest places and their moderation status.</p>
          </div>
          <p className="text-sm text-[#666]">{dashboard.submitted.length} total</p>
        </div>

        {dashboard.submitted.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {dashboard.submitted.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-[24px] border border-black/10 bg-[#fbf8f3] shadow-[0_8px_24px_rgba(0,0,0,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(0,0,0,0.08)]"
              >
                <div className="flex h-36 items-end bg-[linear-gradient(135deg,rgba(0,168,107,0.12),rgba(192,98,47,0.12))] p-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/90 text-[#8b5a2b] shadow-sm">
                    <span className="text-xl font-semibold">{item.name.slice(0, 1).toUpperCase()}</span>
                  </div>
                </div>
                <div className="space-y-3 p-4">
                  <div>
                    <h3 className="text-lg font-semibold text-[#1A1A1A]">{item.name}</h3>
                    <p className="text-sm text-[#666]">{item.region || "Tunisia"}</p>
                  </div>
                  <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusBadgeClass(item.status)}`}>
                    {statusLabel(item.status)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="rounded-[24px] border border-dashed border-black/10 bg-[#fbf8f3] px-4 py-8 text-center text-[#666]">
            You have not submitted any places yet.
          </p>
        )}
      </section>

      <section className="rounded-[28px] border border-black/10 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-2xl font-semibold text-[#1A1A1A]">Explorer Badges</h2>
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
          {[
            { icon: "🗺️", title: "First Spotter", subtitle: "1+ places", earned: dashboard.submitted.length >= 1 },
            { icon: "🔍", title: "Scout", subtitle: "3+ places", earned: dashboard.submitted.length >= 3 },
            { icon: "⭐", title: "Verified Explorer", subtitle: "1+ verified", earned: dashboard.submitted.filter((item) => item.is_verified).length >= 1 },
            { icon: "🏆", title: "GoTounes Curator", subtitle: "5+ verified", earned: dashboard.submitted.filter((item) => item.is_verified).length >= 5 },
          ].map((badge) => (
            <div
              key={badge.title}
              className={`flex min-w-[220px] items-center gap-3 rounded-full border px-4 py-3 ${badge.earned ? "border-[#00A86B]/20 bg-[#f4fbf7]" : "border-black/10 bg-[#faf7f2] opacity-60"}`}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl shadow-sm">{badge.icon}</div>
              <div>
                <p className="text-sm font-semibold text-[#1A1A1A]">{badge.title}</p>
                <p className="text-xs text-[#666]">{badge.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold text-[#1A1A1A]">Saved Places</h2>
          <p className="text-sm text-[#666]">{dashboard.favorites.length} saved</p>
        </div>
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
          <p className="rounded-[24px] border border-black/10 bg-white px-4 py-6 text-center text-[#555]">
            No saved places yet — explore Tunisia and save places you want to visit.
          </p>
        )}
      </section>

      <div className="flex justify-center pb-2 pt-2">
        <SignOutButton />
      </div>
    </main>
  );
}

import Link from "next/link";
import { DestinationCard } from "@/components/destination-card";
import { getCurrentUser, getFavoriteDestinations } from "@/lib/data";

export default async function FavoritesPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-4 px-4 py-10 text-center sm:px-6">
        <h1 className="text-3xl font-semibold text-[#17323a]">Sign in to view favorites</h1>
        <p className="text-[#334c54]">Your favorite destinations are linked to your account.</p>
        <Link href="/profile" className="rounded-xl bg-[#006a6a] px-5 py-2 font-semibold text-white">
          Go to profile
        </Link>
      </main>
    );
  }

  const destinations = await getFavoriteDestinations(user.id);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-5 px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-semibold tracking-tight text-[#17323a]">Your favorites</h1>
      {destinations.length ? (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((destination) => (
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
        </section>
      ) : (
        <p className="text-[#334c54]">No favorites yet. Explore destinations and save the ones you love.</p>
      )}
    </main>
  );
}

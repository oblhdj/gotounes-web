import { redirect } from "next/navigation";
import { SubmitPlaceForm } from "@/components/submit-place-form";
import { getCurrentUser } from "@/lib/data";

export default async function SubmitPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth");
  }

  return (
    <main className="mx-auto w-full max-w-2xl space-y-5 px-4 py-6 sm:px-6">
      <section>
        <h1 className="text-3xl font-semibold tracking-tight text-[#1A1A1A]">Submit a place</h1>
        <p className="mt-1 text-sm text-[#4a4a4a]">Share a destination and help travelers discover Tunisia.</p>
      </section>
      <SubmitPlaceForm userId={user.id} />
    </main>
  );
}

import { AuthForm } from "@/components/auth-form";

export default function AuthPage() {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-5 px-4 py-8 sm:px-6">
      <h1 className="text-4xl font-semibold tracking-tight text-[#1A1A1A]">Account</h1>
      <p className="text-[#4a4a4a]">Sign up or log in to save favorites and submit new places.</p>
      <AuthForm />
    </main>
  );
}

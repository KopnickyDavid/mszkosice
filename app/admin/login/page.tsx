import type { Metadata } from "next";
import Link from "next/link";
import { loginAction } from "../actions";
import { getAdminSession } from "@/app/lib/adminAuth";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Admin prihlásenie",
  description: "Prihlásenie do administračného panela MSZ Košice.",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams?: Promise<{ type?: string; message?: string }> | { type?: string; message?: string };
}) {
  const session = await getAdminSession();

  if (session) {
    redirect("/admin");
  }

  const params = (await searchParams) ?? {};
  const errorMessage = params.type === "error" ? params.message : undefined;

  return (
    <main className="min-h-screen bg-kosice-navy flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white/5 border border-white/10 rounded-2xl p-8">
        <h1 className="text-3xl font-montserrat font-black text-white mb-3 uppercase">
          Admin panel
        </h1>
        <p className="text-kosice-gray mb-6">
          Prihláste sa pre správu dokumentov a noviniek.
        </p>

        {errorMessage && (
          <div className="mb-4 text-sm bg-red-500/10 border border-red-500/30 text-red-300 rounded-lg px-3 py-2">
            {errorMessage}
          </div>
        )}

        <form action={loginAction} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-sm text-kosice-gray mb-1"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white focus:border-kosice-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm text-kosice-gray mb-1"
            >
              Heslo
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white focus:border-kosice-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-kosice-yellow text-kosice-navy font-bold rounded-lg hover:bg-yellow-400 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kosice-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-kosice-navy"
          >
            Prihlásiť sa
          </button>
        </form>

        <Link
          href="/"
          className="inline-block mt-6 text-kosice-yellow text-sm hover:underline"
        >
          Späť na web
        </Link>
      </div>
    </main>
  );
}


import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin | MOSCO Developer"
};

export default function AdminPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#07111f] px-6 text-white">
      <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#101e31] p-10 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-3xl font-bold">
          M
        </div>

        <h1 className="mt-7 text-3xl font-bold">MOSCO Admin</h1>

        <p className="mt-4 leading-7 text-slate-400">
          The private management dashboard is being prepared.
          Secure sign-in, project management, client reviews and
          testimonial management will be implemented here.
        </p>

        <span className="mt-8 inline-flex rounded-full border border-blue-500/30 bg-blue-500/10 px-5 py-2 text-sm text-blue-300">
          Dashboard setup pending
        </span>
      </div>
    </main>
  );
}

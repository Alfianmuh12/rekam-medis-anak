import { login } from "./actions";
import { Activity } from "lucide-react";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-brand-600 text-white">
            <Activity className="h-7 w-7" strokeWidth={2.25} />
          </div>
          <h1 className="text-2xl font-semibold text-ink-900">
            Rekam Medis Anak
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Masuk untuk mengelola data pasien
          </p>
        </div>

        <form
          action={login}
          className="space-y-4 rounded-2xl border border-border bg-surface p-6 shadow-sm"
        >
          {error && (
            <p className="rounded-lg bg-danger-500/10 px-3 py-2 text-sm text-danger-500">
              {error}
            </p>
          )}

          <div>
            <label
              htmlFor="email"
              className="mb-1 block text-sm font-medium text-ink-700"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="dokter@klinik.com"
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1 block text-sm font-medium text-ink-700"
            >
              Kata sandi
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-brand-600 px-4 py-2.5 font-medium text-white transition hover:bg-brand-700"
          >
            Masuk
          </button>
        </form>
      </div>
    </main>
  );
}

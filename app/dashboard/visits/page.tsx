import { Search, History } from "lucide-react";
import { listVisits } from "@/lib/actions/visits";
import { EmptyState } from "@/components/ui/empty-state";
import { VisitTable } from "@/components/visits/visit-table";

export default async function VisitsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; from?: string; to?: string }>;
}) {
  const sp = await searchParams;
  const filters = {
    q: sp.q ?? "",
    status: (sp.status as "berjalan" | "selesai" | "") ?? "",
    from: sp.from ?? "",
    to: sp.to ?? "",
  };

  const { visits, error } = await listVisits(filters);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-ink-900">Riwayat Kunjungan</h1>
        <p className="text-sm text-ink-500">{visits.length} kunjungan ditemukan.</p>
      </div>

      <form
        method="get"
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-surface p-3"
      >
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" />
          <input
            type="text"
            name="q"
            defaultValue={filters.q}
            placeholder="Cari nama pasien..."
            className="w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <select
          name="status"
          defaultValue={filters.status}
          className="rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-brand-500"
        >
          <option value="">Semua status</option>
          <option value="berjalan">Berjalan</option>
          <option value="selesai">Selesai</option>
        </select>
        <input
          type="date"
          name="from"
          defaultValue={filters.from}
          className="rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-brand-500"
        />
        <span className="text-xs text-ink-300">s/d</span>
        <input
          type="date"
          name="to"
          defaultValue={filters.to}
          className="rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-brand-500"
        />
        <button
          type="submit"
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-ink-700 transition hover:bg-surface-muted"
        >
          Terapkan
        </button>
      </form>

      {error && (
        <p className="rounded-lg bg-danger-500/10 px-3 py-2 text-sm text-danger-500">{error}</p>
      )}

      {visits.length === 0 ? (
        <EmptyState
          icon={History}
          title="Belum ada kunjungan"
          description="Riwayat kunjungan akan muncul di sini setelah rekam medis diinput."
        />
      ) : (
        <VisitTable visits={visits} />
      )}
    </div>
  );
}

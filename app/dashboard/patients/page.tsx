import Link from "next/link";
import { Search, UserPlus, Users } from "lucide-react";
import { listPatients } from "@/lib/actions/patients";
import { EmptyState } from "@/components/ui/empty-state";
import { PatientTable } from "@/components/patients/patient-table";

export default async function PatientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; gender?: string; sort?: string }>;
}) {
  const sp = await searchParams;
  const filters = {
    q: sp.q ?? "",
    gender: (sp.gender as "laki-laki" | "perempuan" | "") ?? "",
    sort: (sp.sort as "terbaru" | "nama") ?? "terbaru",
  };

  const { patients, error } = await listPatients(filters);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink-900">Data Anak</h1>
          <p className="text-sm text-ink-500">{patients.length} pasien terdaftar.</p>
        </div>
        <Link
          href="/dashboard/patients/new"
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-700"
        >
          <UserPlus className="h-4 w-4" />
          Tambah Pasien
        </Link>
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
            placeholder="Cari nama anak..."
            className="w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <select
          name="gender"
          defaultValue={filters.gender}
          className="rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-brand-500"
        >
          <option value="">Semua jenis kelamin</option>
          <option value="laki-laki">Laki-laki</option>
          <option value="perempuan">Perempuan</option>
        </select>
        <select
          name="sort"
          defaultValue={filters.sort}
          className="rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-brand-500"
        >
          <option value="terbaru">Terbaru ditambahkan</option>
          <option value="nama">Urutkan nama A-Z</option>
        </select>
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

      {patients.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Belum ada data pasien"
          description="Tambahkan data pasien anak pertama untuk mulai mencatat rekam medis."
          action={
            <Link
              href="/dashboard/patients/new"
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
            >
              Tambah pasien
            </Link>
          }
        />
      ) : (
        <PatientTable patients={patients} />
      )}
    </div>
  );
}

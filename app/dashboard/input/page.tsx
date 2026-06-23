import Link from "next/link";
import { Search, UserPlus, PlayCircle } from "lucide-react";
import { searchPatientsLite } from "@/lib/actions/patients";
import { startVisit, listOngoingVisits } from "@/lib/actions/visits";
import { SectionCard } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { formatAge } from "@/lib/utils/age";
import { genderLabel, formatDateTime } from "@/lib/utils/format";

export default async function InputEntryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; error?: string; patient_id?: string }>;
}) {
  const sp = await searchParams;

  // Jika datang dari "Kunjungan Baru" di profil pasien, langsung mulai kunjungan
  // dan redirect ke wizard tanpa perlu interaksi tambahan.
  if (sp.patient_id) {
    await startVisit(sp.patient_id);
  }

  const patients = await searchPatientsLite(sp.q ?? "");
  const ongoing = await listOngoingVisits();

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-ink-900">Input Rekam Medis</h1>
        <p className="text-sm text-ink-500">
          Pilih pasien untuk memulai kunjungan baru, atau lanjutkan kunjungan yang sedang berjalan.
        </p>
      </div>

      {sp.error && (
        <p className="rounded-lg bg-danger-500/10 px-3 py-2 text-sm text-danger-500">{sp.error}</p>
      )}

      {ongoing.length > 0 && (
        <SectionCard title="Kunjungan Sedang Berjalan" description="Lanjutkan rekam medis yang belum selesai">
          <ul className="space-y-2">
            {ongoing.map((v: any) => (
              <li key={v.id}>
                <Link
                  href={`/dashboard/input/${v.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border p-3 transition hover:bg-surface-muted/60"
                >
                  <div>
                    <p className="text-sm font-medium text-ink-900">{v.patient?.full_name}</p>
                    <p className="text-xs text-ink-500">{formatDateTime(v.visit_date)}</p>
                  </div>
                  <Badge tone="warn">Lanjutkan</Badge>
                </Link>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      <SectionCard
        title="Mulai Kunjungan Baru"
        description="Cari pasien yang sudah terdaftar"
        action={
          <Link
            href="/dashboard/patients/new?redirect_to=input"
            className="flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:text-brand-700"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Pasien Baru
          </Link>
        }
      >
        <form method="get" className="relative mb-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" />
          <input
            type="text"
            name="q"
            defaultValue={sp.q}
            placeholder="Cari nama anak..."
            className="w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </form>

        {patients.length === 0 ? (
          <EmptyState
            icon={UserPlus}
            title="Pasien tidak ditemukan"
            description="Coba kata kunci lain atau tambahkan pasien baru."
          />
        ) : (
          <ul className="space-y-2">
            {patients.map((p) => (
              <li key={p.id}>
                <form action={startVisit.bind(null, p.id)}>
                  <button
                    type="submit"
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-border p-3 text-left transition hover:border-brand-300 hover:bg-brand-50/40"
                  >
                    <div>
                      <p className="text-sm font-medium text-ink-900">{p.full_name}</p>
                      <p className="text-xs text-ink-500">
                        {formatAge(p.birth_date)} · {genderLabel(p.gender)} · Ortu: {p.parent_name}
                      </p>
                    </div>
                    <span className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white">
                      <PlayCircle className="h-3.5 w-3.5" />
                      Mulai
                    </span>
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}

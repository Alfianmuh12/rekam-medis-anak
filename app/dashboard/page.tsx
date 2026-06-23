import Link from "next/link";
import { Users, CalendarCheck, CalendarClock, Activity, ArrowRight } from "lucide-react";
import { getDashboardStats } from "@/lib/actions/stats";
import { StatCard } from "@/components/ui/stat-card";
import { SectionCard } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils/format";
import { formatAge } from "@/lib/utils/age";

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink-900">Dasbor</h1>
          <p className="text-sm text-ink-500">Ringkasan praktik hari ini.</p>
        </div>
        <Link
          href="/dashboard/input"
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-700"
        >
          + Input Rekam Medis
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total pasien" value={stats.totalPatients} icon={Users} />
        <StatCard label="Kunjungan bulan ini" value={stats.visitsThisMonth} icon={CalendarCheck} />
        <StatCard label="Kunjungan hari ini" value={stats.visitsToday} icon={CalendarClock} tone="accent" />
        <StatCard label="Sedang berjalan" value={stats.ongoingVisits} icon={Activity} tone="accent" />
      </div>

      <SectionCard
        title="Kunjungan terbaru"
        description="6 kunjungan paling baru tercatat"
        action={
          <Link
            href="/dashboard/visits"
            className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700"
          >
            Lihat semua <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      >
        {stats.recentVisits.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title="Belum ada kunjungan"
            description="Mulai dengan menambahkan rekam medis kunjungan pertama."
            action={
              <Link
                href="/dashboard/input"
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
              >
                Input rekam medis
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-border">
            {stats.recentVisits.map((v: any) => (
              <li key={v.id}>
                <Link
                  href={`/dashboard/visits/${v.id}`}
                  className="flex items-center justify-between gap-3 py-3 transition hover:bg-surface-muted/60 -mx-1 px-1 rounded-lg"
                >
                  <div>
                    <p className="text-sm font-medium text-ink-900">{v.patient?.full_name}</p>
                    <p className="text-xs text-ink-500">
                      {v.patient?.birth_date && formatAge(v.patient.birth_date, v.visit_date)} ·{" "}
                      {formatDateTime(v.visit_date)}
                    </p>
                  </div>
                  <Badge tone={v.status === "selesai" ? "ok" : "warn"}>
                    {v.status === "selesai" ? "Selesai" : "Berjalan"}
                  </Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}

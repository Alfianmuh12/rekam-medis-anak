import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { PatientWithLatestVisit } from "@/lib/types/database";
import { formatAge } from "@/lib/utils/age";
import { formatDate, genderLabel } from "@/lib/utils/format";
import { Badge } from "@/components/ui/badge";

export function PatientTable({ patients }: { patients: PatientWithLatestVisit[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase tracking-wide text-ink-500">
            <tr>
              <th className="px-4 py-3 font-medium">Nama Anak</th>
              <th className="px-4 py-3 font-medium">Umur</th>
              <th className="px-4 py-3 font-medium">Jenis Kelamin</th>
              <th className="px-4 py-3 font-medium">Orang Tua</th>
              <th className="px-4 py-3 font-medium">Kunjungan Terakhir</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {patients.map((p) => {
              const latestVisit = [...(p.visits ?? [])].sort((a, b) =>
                b.visit_date.localeCompare(a.visit_date)
              )[0];
              return (
                <tr key={p.id} className="transition hover:bg-surface-muted/40">
                  <td className="px-4 py-3">
                    <Link href={`/dashboard/patients/${p.id}`} className="font-medium text-ink-900 hover:text-brand-600">
                      {p.full_name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-ink-700">{formatAge(p.birth_date)}</td>
                  <td className="px-4 py-3">
                    <Badge tone={p.gender === "laki-laki" ? "brand" : "info"}>
                      {genderLabel(p.gender)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-ink-700">{p.parent_name}</td>
                  <td className="px-4 py-3 text-ink-500">
                    {latestVisit ? (
                      <span className="flex items-center gap-2">
                        {formatDate(latestVisit.visit_date)}
                        <Badge tone={latestVisit.status === "selesai" ? "ok" : "warn"}>
                          {latestVisit.status === "selesai" ? "Selesai" : "Berjalan"}
                        </Badge>
                      </span>
                    ) : (
                      <span className="text-ink-300">Belum ada</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/dashboard/patients/${p.id}`}>
                      <ChevronRight className="h-4 w-4 text-ink-300" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

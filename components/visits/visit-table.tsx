import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils/format";
import { formatAge } from "@/lib/utils/age";

export function VisitTable({ visits }: { visits: any[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-surface-muted/50 text-xs uppercase tracking-wide text-ink-500">
            <tr>
              <th className="px-4 py-3 font-medium">Pasien</th>
              <th className="px-4 py-3 font-medium">Umur saat kunjungan</th>
              <th className="px-4 py-3 font-medium">Tanggal & Waktu</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {visits.map((v) => (
              <tr key={v.id} className="transition hover:bg-surface-muted/40">
                <td className="px-4 py-3">
                  <Link href={`/dashboard/visits/${v.id}`} className="font-medium text-ink-900 hover:text-brand-600">
                    {v.patient?.full_name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-ink-700">
                  {v.patient?.birth_date ? formatAge(v.patient.birth_date, v.visit_date) : "-"}
                </td>
                <td className="px-4 py-3 text-ink-500">{formatDateTime(v.visit_date)}</td>
                <td className="px-4 py-3">
                  <Badge tone={v.status === "selesai" ? "ok" : "warn"}>
                    {v.status === "selesai" ? "Selesai" : "Berjalan"}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/dashboard/visits/${v.id}`}>
                    <ChevronRight className="h-4 w-4 text-ink-300" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

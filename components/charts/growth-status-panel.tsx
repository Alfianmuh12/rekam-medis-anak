import type { GrowthAnalysis } from "@/lib/utils/growth";
import { Badge } from "@/components/ui/badge";

export function GrowthStatusPanel({ analysis }: { analysis: GrowthAnalysis }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-border p-3">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-500">Berat / Umur (BB/U)</p>
          {analysis.weight.value != null ? (
            <>
              <p className="readout mt-1 text-lg font-semibold text-ink-900">
                {analysis.weight.value} kg
                <span className="ml-2 text-xs font-normal text-ink-500">
                  (acuan median ±{analysis.weight.medianRef.toFixed(1)} kg)
                </span>
              </p>
              {analysis.weight.status && (
                <Badge tone={analysis.weight.status.level} className="mt-2">
                  {analysis.weight.status.label}
                </Badge>
              )}
            </>
          ) : (
            <p className="mt-1 text-sm text-ink-300">Belum ada data berat.</p>
          )}
        </div>

        <div className="rounded-xl border border-border p-3">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-500">Tinggi / Umur (TB/U)</p>
          {analysis.height.value != null ? (
            <>
              <p className="readout mt-1 text-lg font-semibold text-ink-900">
                {analysis.height.value} cm
                <span className="ml-2 text-xs font-normal text-ink-500">
                  (acuan median ±{analysis.height.medianRef.toFixed(1)} cm)
                </span>
              </p>
              {analysis.height.status && (
                <Badge tone={analysis.height.status.level} className="mt-2">
                  {analysis.height.status.label}
                </Badge>
              )}
            </>
          ) : (
            <p className="mt-1 text-sm text-ink-300">Belum ada data tinggi.</p>
          )}
        </div>
      </div>

      {analysis.ageOutOfRange && (
        <p className="text-xs text-warn-500">
          Umur anak di atas 60 bulan — acuan tabel ini dibuat untuk 0–5 tahun, hasil di atas
          hanya ekstrapolasi kasar.
        </p>
      )}

      <p className="text-xs text-ink-300">
        Estimasi disederhanakan, bukan kurva WHO/KMS resmi. Gunakan sebagai indikasi awal saja —
        selalu konfirmasi dengan kurva pertumbuhan resmi dan penilaian klinis.
      </p>
    </div>
  );
}

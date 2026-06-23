import { getAnalyticsData } from "@/lib/actions/stats";
import { SectionCard } from "@/components/ui/card";
import { GenderDistributionChart } from "@/components/charts/gender-distribution-chart";
import { VisitsTrendChart } from "@/components/charts/visits-trend-chart";
import { NutritionStatusChart } from "@/components/charts/nutrition-status-chart";
import { analyzeGrowth, type GrowthStatus } from "@/lib/utils/growth";
import type { Gender } from "@/lib/types/database";

const HEIGHT_LEVEL_LABEL: Record<GrowthStatus["level"], string> = {
  danger: "Sangat pendek",
  warn: "Pendek",
  ok: "Normal",
  info: "Tinggi",
};

const WEIGHT_LEVEL_LABEL: Record<GrowthStatus["level"], string> = {
  danger: "Sangat kurang",
  warn: "Kurang",
  ok: "Normal",
  info: "Risiko lebih",
};

const LEVEL_ORDER: GrowthStatus["level"][] = ["danger", "warn", "ok", "info"];

const MONTH_LABEL = new Intl.DateTimeFormat("id-ID", { month: "short", year: "2-digit" });

export default async function AnalyticsPage() {
  const { patients, visits } = await getAnalyticsData();

  const genderCounts = patients.reduce(
    (acc, p) => {
      if (p.gender === "laki-laki") acc.laki += 1;
      else acc.perempuan += 1;
      return acc;
    },
    { laki: 0, perempuan: 0 }
  );

  // Tren kunjungan 6 bulan terakhir.
  const now = new Date();
  const monthBuckets: { key: string; label: string; total: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    monthBuckets.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: MONTH_LABEL.format(d), total: 0 });
  }
  for (const v of visits) {
    const d = new Date(v.visit_date);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const bucket = monthBuckets.find((b) => b.key === key);
    if (bucket) bucket.total += 1;
  }

  // Ambil pengukuran fisik terbaru per pasien untuk analisa BB/TB.
  const patientMap = new Map(patients.map((p) => [p.id, p]));
  const latestExamByPatient = new Map<string, { visit_date: string; weight_kg: number | null; height_cm: number | null }>();
  for (const v of visits) {
    if (!v.physical_exam) continue;
    latestExamByPatient.set(v.patient_id, {
      visit_date: v.visit_date,
      weight_kg: v.physical_exam.weight_kg,
      height_cm: v.physical_exam.height_cm,
    });
  }

  const heightCounts: Record<GrowthStatus["level"], number> = { danger: 0, warn: 0, ok: 0, info: 0 };
  const weightCounts: Record<GrowthStatus["level"], number> = { danger: 0, warn: 0, ok: 0, info: 0 };

  for (const [patientId, exam] of latestExamByPatient) {
    const patient = patientMap.get(patientId);
    if (!patient) continue;

    const analysis = analyzeGrowth({
      gender: patient.gender as Gender,
      birthDateIso: patient.birth_date,
      measuredAtIso: exam.visit_date,
      weightKg: exam.weight_kg,
      heightCm: exam.height_cm,
    });

    if (analysis.height.status) heightCounts[analysis.height.status.level] += 1;
    if (analysis.weight.status) weightCounts[analysis.weight.status.level] += 1;
  }

  const heightChartData = LEVEL_ORDER.map((level) => ({
    label: HEIGHT_LEVEL_LABEL[level],
    total: heightCounts[level],
    level,
  }));
  const weightChartData = LEVEL_ORDER.map((level) => ({
    label: WEIGHT_LEVEL_LABEL[level],
    total: weightCounts[level],
    level,
  }));

  const stuntingCount = heightCounts.danger + heightCounts.warn;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-ink-900">Analisa</h1>
        <p className="text-sm text-ink-500">Ringkasan data pasien dan indikasi pertumbuhan.</p>
      </div>

      {stuntingCount > 0 && (
        <p className="rounded-lg bg-warn-500/10 px-3 py-2 text-sm text-warn-500">
          {stuntingCount} pasien terindikasi pendek/sangat pendek (TB/U) berdasarkan pengukuran
          terakhir — perlu verifikasi dengan kurva WHO/KMS resmi.
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SectionCard title="Distribusi Jenis Kelamin">
          <GenderDistributionChart laki={genderCounts.laki} perempuan={genderCounts.perempuan} />
        </SectionCard>
        <SectionCard title="Tren Kunjungan" description="6 bulan terakhir">
          <VisitsTrendChart data={monthBuckets} />
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SectionCard title="Status Tinggi / Umur (TB/U)" description="Berdasarkan pengukuran terbaru tiap pasien">
          <NutritionStatusChart data={heightChartData} />
        </SectionCard>
        <SectionCard title="Status Berat / Umur (BB/U)" description="Berdasarkan pengukuran terbaru tiap pasien">
          <NutritionStatusChart data={weightChartData} />
        </SectionCard>
      </div>

      <p className="text-xs text-ink-300">
        Analisa BB/U dan TB/U di atas memakai acuan median yang disederhanakan (bukan tabel LMS
        WHO Child Growth Standards resmi) dan hanya ditujukan sebagai indikasi awal. Selalu
        verifikasi dengan kurva pertumbuhan resmi dan penilaian klinis dokter sebelum mengambil
        keputusan tatalaksana.
      </p>
    </div>
  );
}

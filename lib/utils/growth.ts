/**
 * ============================================================
 * ANALISA PERTUMBUHAN SEDERHANA (BB/U & TB/U)
 * ============================================================
 *
 * PENTING — BACA SEBELUM MEMAKAI SECARA KLINIS:
 * Modul ini memakai tabel median berat/tinggi yang DISEDERHANAKAN
 * (titik acuan tiap beberapa bulan, diinterpolasi linear) dan estimasi
 * SD yang juga disederhanakan (persentase tetap dari median), bukan
 * tabel LMS resmi WHO Child Growth Standards.
 *
 * Tujuannya hanya untuk memberi indikasi kasar / triase awal di dalam
 * dashboard. SELALU verifikasi dengan kurva pertumbuhan WHO/KMS resmi
 * dan penilaian klinis dokter sebelum dipakai untuk diagnosis atau
 * keputusan tatalaksana apa pun.
 */

import { ageInMonths } from "./age";
import type { Gender } from "@/lib/types/database";

type RefPoint = { months: number; median: number };

// Median berat (kg) per umur — perkiraan, disederhanakan dari WHO Child Growth Standards.
const WEIGHT_MEDIAN: Record<Gender, RefPoint[]> = {
  "laki-laki": [
    { months: 0, median: 3.3 },
    { months: 3, median: 6.4 },
    { months: 6, median: 7.9 },
    { months: 9, median: 8.9 },
    { months: 12, median: 9.6 },
    { months: 15, median: 10.3 },
    { months: 18, median: 10.9 },
    { months: 21, median: 11.5 },
    { months: 24, median: 12.2 },
    { months: 30, median: 13.3 },
    { months: 36, median: 14.3 },
    { months: 42, median: 15.3 },
    { months: 48, median: 16.3 },
    { months: 54, median: 17.2 },
    { months: 60, median: 18.3 },
  ],
  perempuan: [
    { months: 0, median: 3.2 },
    { months: 3, median: 5.8 },
    { months: 6, median: 7.3 },
    { months: 9, median: 8.2 },
    { months: 12, median: 8.9 },
    { months: 15, median: 9.6 },
    { months: 18, median: 10.2 },
    { months: 21, median: 10.9 },
    { months: 24, median: 11.5 },
    { months: 30, median: 12.7 },
    { months: 36, median: 13.9 },
    { months: 42, median: 15.0 },
    { months: 48, median: 16.1 },
    { months: 54, median: 17.2 },
    { months: 60, median: 18.2 },
  ],
};

// Median tinggi/panjang (cm) per umur — perkiraan, disederhanakan dari WHO Child Growth Standards.
const HEIGHT_MEDIAN: Record<Gender, RefPoint[]> = {
  "laki-laki": [
    { months: 0, median: 49.9 },
    { months: 3, median: 61.4 },
    { months: 6, median: 67.6 },
    { months: 9, median: 72.0 },
    { months: 12, median: 75.7 },
    { months: 15, median: 79.1 },
    { months: 18, median: 82.3 },
    { months: 21, median: 85.1 },
    { months: 24, median: 87.8 },
    { months: 30, median: 91.9 },
    { months: 36, median: 96.1 },
    { months: 42, median: 99.9 },
    { months: 48, median: 103.3 },
    { months: 54, median: 106.7 },
    { months: 60, median: 110.0 },
  ],
  perempuan: [
    { months: 0, median: 49.1 },
    { months: 3, median: 59.8 },
    { months: 6, median: 65.7 },
    { months: 9, median: 70.1 },
    { months: 12, median: 74.0 },
    { months: 15, median: 77.5 },
    { months: 18, median: 80.7 },
    { months: 21, median: 83.7 },
    { months: 24, median: 86.4 },
    { months: 30, median: 90.7 },
    { months: 36, median: 95.1 },
    { months: 42, median: 99.0 },
    { months: 48, median: 102.7 },
    { months: 54, median: 106.2 },
    { months: 60, median: 109.4 },
  ],
};

// Estimasi kasar SD sebagai persentase median (penyederhanaan).
const WEIGHT_SD_RATIO = 0.13;
const HEIGHT_SD_RATIO = 0.04;

function interpolateMedian(table: RefPoint[], months: number): number {
  const clamped = Math.min(Math.max(months, 0), table[table.length - 1].months);

  for (let i = 0; i < table.length - 1; i++) {
    const a = table[i];
    const b = table[i + 1];
    if (clamped >= a.months && clamped <= b.months) {
      const t = b.months === a.months ? 0 : (clamped - a.months) / (b.months - a.months);
      return a.median + t * (b.median - a.median);
    }
  }
  return table[table.length - 1].median;
}

export type GrowthStatus = {
  label: string;
  level: "danger" | "warn" | "ok" | "info";
};

export type GrowthAnalysis = {
  ageMonths: number;
  ageOutOfRange: boolean;
  weight: {
    value: number | null;
    medianRef: number;
    z: number | null;
    status: GrowthStatus | null;
  };
  height: {
    value: number | null;
    medianRef: number;
    z: number | null;
    status: GrowthStatus | null;
  };
};

function classifyHeightForAge(z: number): GrowthStatus {
  if (z < -3) return { label: "Sangat pendek (curiga stunting berat)", level: "danger" };
  if (z < -2) return { label: "Pendek (curiga stunting)", level: "warn" };
  if (z <= 2) return { label: "Normal", level: "ok" };
  return { label: "Tinggi di atas rata-rata", level: "info" };
}

function classifyWeightForAge(z: number): GrowthStatus {
  if (z < -3) return { label: "Berat badan sangat kurang", level: "danger" };
  if (z < -2) return { label: "Berat badan kurang", level: "warn" };
  if (z <= 2) return { label: "Berat badan normal", level: "ok" };
  return { label: "Risiko berat badan lebih", level: "info" };
}

export function analyzeGrowth(params: {
  gender: Gender;
  birthDateIso: string;
  measuredAtIso: string;
  weightKg: number | null;
  heightCm: number | null;
}): GrowthAnalysis {
  const { gender, birthDateIso, measuredAtIso, weightKg, heightCm } = params;
  const ageMonths = ageInMonths(birthDateIso, measuredAtIso);
  const ageOutOfRange = ageMonths > 60;

  const weightMedianRef = interpolateMedian(WEIGHT_MEDIAN[gender], ageMonths);
  const heightMedianRef = interpolateMedian(HEIGHT_MEDIAN[gender], ageMonths);

  let weightZ: number | null = null;
  let weightStatus: GrowthStatus | null = null;
  if (weightKg != null && !Number.isNaN(weightKg)) {
    weightZ = (weightKg - weightMedianRef) / (weightMedianRef * WEIGHT_SD_RATIO);
    weightStatus = classifyWeightForAge(weightZ);
  }

  let heightZ: number | null = null;
  let heightStatus: GrowthStatus | null = null;
  if (heightCm != null && !Number.isNaN(heightCm)) {
    heightZ = (heightCm - heightMedianRef) / (heightMedianRef * HEIGHT_SD_RATIO);
    heightStatus = classifyHeightForAge(heightZ);
  }

  return {
    ageMonths,
    ageOutOfRange,
    weight: { value: weightKg, medianRef: weightMedianRef, z: weightZ, status: weightStatus },
    height: { value: heightCm, medianRef: heightMedianRef, z: heightZ, status: heightStatus },
  };
}

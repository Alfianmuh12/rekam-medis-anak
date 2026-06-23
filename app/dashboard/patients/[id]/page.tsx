import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Pencil, ClipboardPlus, CalendarClock, Trash2 } from "lucide-react";
import { getPatient, getPatientVisits, deletePatient } from "@/lib/actions/patients";
import { SectionCard } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { SubmitButton } from "@/components/ui/submit-button";
import { ConfirmForm } from "@/components/ui/confirm-form";
import { formatAge } from "@/lib/utils/age";
import { formatDate, genderLabel } from "@/lib/utils/format";
import { GrowthChart } from "@/components/charts/growth-chart";
import { GrowthStatusPanel } from "@/components/charts/growth-status-panel";
import { analyzeGrowth } from "@/lib/utils/growth";

export default async function PatientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const patient = await getPatient(id);
  if (!patient) notFound();

  const visits = await getPatientVisits(id);

  const chartData = visits
    .filter((v: any) => v.physical_exam?.weight_kg != null || v.physical_exam?.height_cm != null)
    .map((v: any) => ({
      visit_date: v.visit_date,
      label: formatDate(v.visit_date),
      weight_kg: v.physical_exam?.weight_kg ?? null,
      height_cm: v.physical_exam?.height_cm ?? null,
    }));

  const latestExamVisit = [...visits].reverse().find((v: any) => v.physical_exam);
  const latestAnalysis = latestExamVisit
    ? analyzeGrowth({
        gender: patient.gender,
        birthDateIso: patient.birth_date,
        measuredAtIso: (latestExamVisit as any).visit_date,
        weightKg: (latestExamVisit as any).physical_exam?.weight_kg ?? null,
        heightCm: (latestExamVisit as any).physical_exam?.height_cm ?? null,
      })
    : null;

  return (
    <div className="space-y-5">
      <Link
        href="/dashboard/patients"
        className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Data Anak
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold text-ink-900">{patient.full_name}</h1>
            <Badge tone={patient.gender === "laki-laki" ? "brand" : "info"}>
              {genderLabel(patient.gender)}
            </Badge>
          </div>
          <p className="text-sm text-ink-500">
            {formatAge(patient.birth_date)} · Lahir {formatDate(patient.birth_date)} · Orang tua:{" "}
            {patient.parent_name}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/dashboard/patients/${patient.id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium text-ink-700 hover:bg-surface-muted"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Link>
          <Link
            href={`/dashboard/input?patient_id=${patient.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            <ClipboardPlus className="h-3.5 w-3.5" />
            Kunjungan Baru
          </Link>
          <ConfirmForm
            action={deletePatient.bind(null, patient.id)}
            confirmMessage={`Hapus data ${patient.full_name}? Seluruh riwayat kunjungan, anamnesis, pemeriksaan, dan file terkait akan terhapus permanen.`}
          >
            <SubmitButton variant="danger">
              <Trash2 className="h-3.5 w-3.5" />
              Hapus
            </SubmitButton>
          </ConfirmForm>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <SectionCard title="Grafik Pertumbuhan" description="Berat & tinggi dari setiap kunjungan">
            <GrowthChart data={chartData} />
          </SectionCard>

          <SectionCard title="Riwayat Kunjungan">
            {visits.length === 0 ? (
              <EmptyState icon={CalendarClock} title="Belum ada kunjungan tercatat" />
            ) : (
              <ul className="divide-y divide-border">
                {[...visits].reverse().map((v: any) => (
                  <li key={v.id}>
                    <Link
                      href={`/dashboard/visits/${v.id}`}
                      className="flex items-center justify-between gap-3 py-3 transition hover:bg-surface-muted/60 -mx-1 px-1 rounded-lg"
                    >
                      <div>
                        <p className="text-sm font-medium text-ink-900">{formatDate(v.visit_date)}</p>
                        <p className="text-xs text-ink-500">
                          {v.management_plan?.diagnosis ?? "Diagnosis belum diisi"}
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

        <div className="space-y-5">
          <SectionCard title="Analisa BB/TB Terkini" description="Berdasarkan pemeriksaan fisik terakhir">
            {latestAnalysis ? (
              <GrowthStatusPanel analysis={latestAnalysis} />
            ) : (
              <p className="text-sm text-ink-300">Belum ada data pemeriksaan fisik.</p>
            )}
          </SectionCard>

          <SectionCard title="Data Orang Tua / Wali">
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-ink-500">Nama</dt>
                <dd className="text-ink-900">{patient.parent_name}</dd>
              </div>
              <div>
                <dt className="text-ink-500">No. Telepon</dt>
                <dd className="text-ink-900">{patient.parent_phone || "-"}</dd>
              </div>
              <div>
                <dt className="text-ink-500">Alamat</dt>
                <dd className="text-ink-900">{patient.address || "-"}</dd>
              </div>
              {patient.notes && (
                <div>
                  <dt className="text-ink-500">Catatan</dt>
                  <dd className="text-ink-900">{patient.notes}</dd>
                </div>
              )}
            </dl>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

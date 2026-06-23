import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ExternalLink } from "lucide-react";
import { getVisitFull } from "@/lib/actions/visits";
import { getSupportingExamSignedUrl } from "@/lib/actions/supporting-exam";
import { saveAnamnesisAndContinue, savePhysicalExamAndContinue, saveManagementPlanAndContinue } from "@/lib/actions/wizard";
import { SectionCard } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WizardStepper } from "@/components/forms/wizard-stepper";
import { AnamnesisForm } from "@/components/forms/anamnesis-form";
import { PhysicalExamForm } from "@/components/forms/physical-exam-form";
import { SupportingExamForm } from "@/components/forms/supporting-exam-form";
import { ManagementPlanForm } from "@/components/forms/management-plan-form";
import { CpptForm } from "@/components/forms/cppt-form";
import { formatDateTime, genderLabel } from "@/lib/utils/format";
import { formatAge } from "@/lib/utils/age";

const STEP_TITLES: Record<number, { title: string; description: string }> = {
  1: { title: "Anamnesis", description: "Riwayat keluhan dan kesehatan pasien" },
  2: { title: "Pemeriksaan Fisik", description: "Antropometri dan tanda vital" },
  3: { title: "Pemeriksaan Penunjang", description: "Unggah hasil lab, rontgen, USG, dll (opsional)" },
  4: { title: "Penatalaksanaan", description: "Diagnosis dan rencana terapi" },
  5: { title: "CPPT (SOAP)", description: "Catatan perkembangan harian pasien" },
};

export default async function WizardPage({
  params,
  searchParams,
}: {
  params: Promise<{ visitId: string }>;
  searchParams: Promise<{ step?: string; error?: string }>;
}) {
  const { visitId } = await params;
  const sp = await searchParams;
  const step = Math.min(Math.max(Number(sp.step ?? "1") || 1, 1), 5);

  const visit = await getVisitFull(visitId);
  if (!visit) notFound();

  const completed = {
    1: !!visit.anamnesis,
    2: !!visit.physical_exam,
    3: visit.supporting_exam.length > 0,
    4: !!visit.management_plan,
    5: visit.cppt_notes.length > 0,
  };

  const supportingFiles =
    step === 3
      ? await Promise.all(
          visit.supporting_exam.map(async (f) => ({
            ...f,
            signedUrl: await getSupportingExamSignedUrl(f.file_url),
          }))
        )
      : [];

  const backHref = step === 1 ? "/dashboard/input" : `/dashboard/input/${visit.id}?step=${step - 1}`;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold text-ink-900">{visit.patient.full_name}</h1>
            <Badge tone={visit.status === "selesai" ? "ok" : "warn"}>
              {visit.status === "selesai" ? "Selesai" : "Berjalan"}
            </Badge>
          </div>
          <p className="text-sm text-ink-500">
            {formatAge(visit.patient.birth_date, visit.visit_date)} · {genderLabel(visit.patient.gender)} ·{" "}
            {formatDateTime(visit.visit_date)}
          </p>
        </div>
        <Link
          href={`/dashboard/visits/${visit.id}`}
          className="inline-flex items-center gap-1.5 text-sm text-brand-600 hover:text-brand-700"
        >
          Lihat ringkasan lengkap
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {visit.status === "selesai" && (
        <p className="flex items-center gap-2 rounded-lg bg-ok-500/10 px-3 py-2 text-sm text-ok-500">
          <CheckCircle2 className="h-4 w-4" />
          Kunjungan ini sudah ditandai selesai. Kamu masih bisa membuka & mengubah data tiap tahap.
        </p>
      )}

      <WizardStepper visitId={visit.id} currentStep={step} completed={completed} />

      {sp.error && (
        <p className="rounded-lg bg-danger-500/10 px-3 py-2 text-sm text-danger-500">{sp.error}</p>
      )}

      <SectionCard title={`${step}. ${STEP_TITLES[step].title}`} description={STEP_TITLES[step].description}>
        {step === 1 && (
          <AnamnesisForm
            action={saveAnamnesisAndContinue.bind(null, visit.id)}
            data={visit.anamnesis}
            backHref={backHref}
          />
        )}
        {step === 2 && (
          <PhysicalExamForm
            action={savePhysicalExamAndContinue.bind(null, visit.id)}
            data={visit.physical_exam}
            backHref={backHref}
          />
        )}
        {step === 3 && (
          <SupportingExamForm visitId={visit.id} files={supportingFiles} backHref={backHref} />
        )}
        {step === 4 && (
          <ManagementPlanForm
            action={saveManagementPlanAndContinue.bind(null, visit.id)}
            data={visit.management_plan}
            backHref={backHref}
          />
        )}
        {step === 5 && <CpptForm visitId={visit.id} notes={visit.cppt_notes} backHref={backHref} />}
      </SectionCard>
    </div>
  );
}

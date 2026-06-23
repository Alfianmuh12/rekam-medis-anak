import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, Paperclip, CheckCircle2, Pencil, Trash2 } from "lucide-react";
import { getVisitFull, finishVisit, deleteVisit } from "@/lib/actions/visits";
import { getSupportingExamSignedUrl } from "@/lib/actions/supporting-exam";
import { SectionCard } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SubmitButton } from "@/components/ui/submit-button";
import { ConfirmForm } from "@/components/ui/confirm-form";
import { formatDate, formatDateTime, genderLabel } from "@/lib/utils/format";
import { formatAge } from "@/lib/utils/age";
import { analyzeGrowth } from "@/lib/utils/growth";
import { GrowthStatusPanel } from "@/components/charts/growth-status-panel";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-3 gap-3 py-1.5 text-sm">
      <dt className="text-ink-500">{label}</dt>
      <dd className="col-span-2 text-ink-900">{value || <span className="text-ink-300">-</span>}</dd>
    </div>
  );
}

export default async function VisitDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const visit = await getVisitFull(id);
  if (!visit) notFound();

  const supportingFiles = await Promise.all(
    visit.supporting_exam.map(async (f) => ({
      ...f,
      signedUrl: await getSupportingExamSignedUrl(f.file_url),
    }))
  );

  const analysis =
    visit.physical_exam
      ? analyzeGrowth({
          gender: visit.patient.gender,
          birthDateIso: visit.patient.birth_date,
          measuredAtIso: visit.visit_date,
          weightKg: visit.physical_exam.weight_kg,
          heightCm: visit.physical_exam.height_cm,
        })
      : null;

  const finishVisitAction = finishVisit.bind(null, visit.id);
  const deleteVisitAction = deleteVisit.bind(null, visit.id);

  return (
    <div className="space-y-5">
      <Link
        href="/dashboard/visits"
        className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Riwayat Kunjungan
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Link href={`/dashboard/patients/${visit.patient.id}`} className="text-xl font-semibold text-ink-900 hover:text-brand-600">
              {visit.patient.full_name}
            </Link>
            <Badge tone={visit.status === "selesai" ? "ok" : "warn"}>
              {visit.status === "selesai" ? "Selesai" : "Berjalan"}
            </Badge>
          </div>
          <p className="text-sm text-ink-500">
            {formatAge(visit.patient.birth_date, visit.visit_date)} ·{" "}
            {genderLabel(visit.patient.gender)} · Kunjungan {formatDateTime(visit.visit_date)}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/dashboard/input/${visit.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium text-ink-700 hover:bg-surface-muted"
          >
            <Pencil className="h-3.5 w-3.5" />
            Lanjutkan / Edit
          </Link>
          {visit.status === "berjalan" && (
            <form action={finishVisitAction}>
              <SubmitButton>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Tandai Selesai
              </SubmitButton>
            </form>
          )}
          <ConfirmForm
            action={deleteVisitAction}
            confirmMessage={`Hapus kunjungan ${visit.patient.full_name} tanggal ${formatDate(visit.visit_date)}? Semua data anamnesis, pemeriksaan, dan file terkait akan terhapus permanen.`}
          >
            <SubmitButton variant="danger">
              <Trash2 className="h-3.5 w-3.5" />
              Hapus Kunjungan
            </SubmitButton>
          </ConfirmForm>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <SectionCard title="1. Anamnesis">
            {visit.anamnesis ? (
              <dl>
                <Row label="Keluhan utama" value={visit.anamnesis.chief_complaint} />
                <Row label="Riwayat penyakit" value={visit.anamnesis.history_of_illness} />
                <Row label="Riwayat penyakit dahulu" value={visit.anamnesis.past_medical_history} />
                <Row label="Riwayat kelahiran" value={visit.anamnesis.birth_history} />
                <Row label="Riwayat imunisasi" value={visit.anamnesis.immunization_history} />
                <Row label="Riwayat keluarga" value={visit.anamnesis.family_history} />
              </dl>
            ) : (
              <p className="text-sm text-ink-300">Belum diisi.</p>
            )}
          </SectionCard>

          <SectionCard title="2. Pemeriksaan Fisik">
            {visit.physical_exam ? (
              <div className="space-y-3">
                <dl>
                  <Row label="Berat badan" value={visit.physical_exam.weight_kg ? `${visit.physical_exam.weight_kg} kg` : null} />
                  <Row label="Tinggi badan" value={visit.physical_exam.height_cm ? `${visit.physical_exam.height_cm} cm` : null} />
                  <Row
                    label="Lingkar kepala"
                    value={visit.physical_exam.head_circumference_cm ? `${visit.physical_exam.head_circumference_cm} cm` : null}
                  />
                  <Row
                    label="Tanda vital"
                    value={
                      <span className="readout text-xs">
                        {visit.physical_exam.vitals.nadi != null && `Nadi ${visit.physical_exam.vitals.nadi}x/m  `}
                        {visit.physical_exam.vitals.suhu != null && `Suhu ${visit.physical_exam.vitals.suhu}°C  `}
                        {visit.physical_exam.vitals.napas != null && `Napas ${visit.physical_exam.vitals.napas}x/m  `}
                        {visit.physical_exam.vitals.spo2 != null && `SpO2 ${visit.physical_exam.vitals.spo2}%  `}
                        {visit.physical_exam.vitals.tekanan_darah && `TD ${visit.physical_exam.vitals.tekanan_darah}`}
                      </span>
                    }
                  />
                  <Row label="Keadaan umum" value={visit.physical_exam.general_appearance} />
                  <Row label="Pemeriksaan sistemik" value={visit.physical_exam.systemic_exam} />
                </dl>
                {analysis && (
                  <div className="border-t border-border pt-3">
                    <GrowthStatusPanel analysis={analysis} />
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-ink-300">Belum diisi.</p>
            )}
          </SectionCard>

          <SectionCard title="3. Pemeriksaan Penunjang">
            {supportingFiles.length === 0 ? (
              <p className="text-sm text-ink-300">Tidak ada file diunggah.</p>
            ) : (
              <ul className="space-y-2">
                {supportingFiles.map((f) => (
                  <li key={f.id} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <Paperclip className="h-4 w-4 shrink-0 text-ink-300" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink-900">{f.exam_type}</p>
                        <p className="truncate text-xs text-ink-500">{f.file_name}</p>
                      </div>
                    </div>
                    {f.signedUrl && (
                      <a
                        href={f.signedUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-surface-muted"
                      >
                        Lihat File
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          <SectionCard title="4. Penatalaksanaan">
            {visit.management_plan ? (
              <dl>
                <Row label="Diagnosis" value={visit.management_plan.diagnosis} />
                <Row label="Tatalaksana" value={visit.management_plan.treatment_notes} />
                <Row label="Obat" value={visit.management_plan.medications} />
                <Row label="Rencana kontrol" value={visit.management_plan.follow_up_plan} />
              </dl>
            ) : (
              <p className="text-sm text-ink-300">Belum diisi.</p>
            )}
          </SectionCard>

          <SectionCard title="5. CPPT (SOAP)">
            {visit.cppt_notes.length === 0 ? (
              <p className="text-sm text-ink-300">Belum ada catatan SOAP.</p>
            ) : (
              <ul className="space-y-3">
                {visit.cppt_notes.map((note) => (
                  <li key={note.id} className="rounded-xl border border-border p-3">
                    <p className="mb-2 flex items-center gap-1.5 text-xs text-ink-500">
                      <FileText className="h-3.5 w-3.5" />
                      {formatDateTime(note.created_at)}
                    </p>
                    <dl>
                      <Row label="S" value={note.subjective} />
                      <Row label="O" value={note.objective} />
                      <Row label="A" value={note.assessment} />
                      <Row label="P" value={note.planning} />
                    </dl>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>

        <div className="space-y-5">
          <SectionCard title="Ringkasan Pasien">
            <dl>
              <Row label="Nama" value={visit.patient.full_name} />
              <Row label="Lahir" value={formatDate(visit.patient.birth_date)} />
              <Row label="Jenis kelamin" value={genderLabel(visit.patient.gender)} />
              <Row label="Orang tua" value={visit.patient.parent_name} />
              <Row label="Telepon" value={visit.patient.parent_phone} />
            </dl>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

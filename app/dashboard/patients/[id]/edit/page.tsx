import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPatient, updatePatient } from "@/lib/actions/patients";
import { PatientForm } from "@/components/patients/patient-form";
import { Card } from "@/components/ui/card";

export default async function EditPatientPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const patient = await getPatient(id);
  if (!patient) notFound();

  const action = updatePatient.bind(null, id);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link
        href={`/dashboard/patients/${id}`}
        className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke profil pasien
      </Link>

      <div>
        <h1 className="text-xl font-semibold text-ink-900">Edit Data Pasien</h1>
        <p className="text-sm text-ink-500">{patient.full_name}</p>
      </div>

      {sp.error && (
        <p className="rounded-lg bg-danger-500/10 px-3 py-2 text-sm text-danger-500">{sp.error}</p>
      )}

      <Card className="p-6">
        <PatientForm action={action} patient={patient} submitLabel="Simpan Perubahan" />
      </Card>
    </div>
  );
}

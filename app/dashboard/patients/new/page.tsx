import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createPatient } from "@/lib/actions/patients";
import { PatientForm } from "@/components/patients/patient-form";
import { Card } from "@/components/ui/card";

export default async function NewPatientPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; redirect_to?: string }>;
}) {
  const sp = await searchParams;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link
        href="/dashboard/patients"
        className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Data Anak
      </Link>

      <div>
        <h1 className="text-xl font-semibold text-ink-900">Tambah Pasien Baru</h1>
        <p className="text-sm text-ink-500">Isi data master pasien anak.</p>
      </div>

      {sp.error && (
        <p className="rounded-lg bg-danger-500/10 px-3 py-2 text-sm text-danger-500">{sp.error}</p>
      )}

      <Card className="p-6">
        <PatientForm action={createPatient} redirectTo={sp.redirect_to} />
      </Card>
    </div>
  );
}

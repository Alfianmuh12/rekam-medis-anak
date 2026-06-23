import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Field, TextArea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import type { Anamnesis } from "@/lib/types/database";

export function AnamnesisForm({
  action,
  data,
  backHref,
}: {
  action: (formData: FormData) => void;
  data: Anamnesis | null;
  backHref: string;
}) {
  return (
    <form action={action} className="space-y-4">
      <Field label="Keluhan Utama" htmlFor="chief_complaint" required>
        <TextArea
          id="chief_complaint"
          name="chief_complaint"
          required
          defaultValue={data?.chief_complaint}
          placeholder="Keluhan yang dibawa orang tua/pasien saat ini"
        />
      </Field>
      <Field label="Riwayat Penyakit Sekarang" htmlFor="history_of_illness">
        <TextArea
          id="history_of_illness"
          name="history_of_illness"
          defaultValue={data?.history_of_illness ?? ""}
        />
      </Field>
      <Field label="Riwayat Penyakit Dahulu" htmlFor="past_medical_history">
        <TextArea
          id="past_medical_history"
          name="past_medical_history"
          defaultValue={data?.past_medical_history ?? ""}
        />
      </Field>
      <Field label="Riwayat Kelahiran" htmlFor="birth_history">
        <TextArea
          id="birth_history"
          name="birth_history"
          defaultValue={data?.birth_history ?? ""}
          placeholder="Cara lahir, BB lahir, usia gestasi, dll."
        />
      </Field>
      <Field label="Riwayat Imunisasi" htmlFor="immunization_history">
        <TextArea
          id="immunization_history"
          name="immunization_history"
          defaultValue={data?.immunization_history ?? ""}
        />
      </Field>
      <Field label="Riwayat Keluarga" htmlFor="family_history">
        <TextArea id="family_history" name="family_history" defaultValue={data?.family_history ?? ""} />
      </Field>

      <div className="flex items-center justify-between pt-2">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali
        </Link>
        <SubmitButton>Simpan & Lanjut</SubmitButton>
      </div>
    </form>
  );
}

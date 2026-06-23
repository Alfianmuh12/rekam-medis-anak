import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Field, TextInput, TextArea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import type { PhysicalExam } from "@/lib/types/database";

export function PhysicalExamForm({
  action,
  data,
  backHref,
}: {
  action: (formData: FormData) => void;
  data: PhysicalExam | null;
  backHref: string;
}) {
  return (
    <form action={action} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Berat Badan" htmlFor="weight_kg" hint="kg">
          <TextInput
            id="weight_kg"
            name="weight_kg"
            type="number"
            step="0.01"
            min="0"
            defaultValue={data?.weight_kg ?? ""}
          />
        </Field>
        <Field label="Tinggi/Panjang Badan" htmlFor="height_cm" hint="cm">
          <TextInput
            id="height_cm"
            name="height_cm"
            type="number"
            step="0.1"
            min="0"
            defaultValue={data?.height_cm ?? ""}
          />
        </Field>
        <Field label="Lingkar Kepala" htmlFor="head_circumference_cm" hint="cm">
          <TextInput
            id="head_circumference_cm"
            name="head_circumference_cm"
            type="number"
            step="0.1"
            min="0"
            defaultValue={data?.head_circumference_cm ?? ""}
          />
        </Field>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-ink-700">Tanda Vital</p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Field label="Nadi" htmlFor="nadi" hint="x/menit">
            <TextInput id="nadi" name="nadi" type="number" defaultValue={data?.vitals?.nadi ?? ""} />
          </Field>
          <Field label="Suhu" htmlFor="suhu" hint="°C">
            <TextInput id="suhu" name="suhu" type="number" step="0.1" defaultValue={data?.vitals?.suhu ?? ""} />
          </Field>
          <Field label="Napas" htmlFor="napas" hint="x/menit">
            <TextInput id="napas" name="napas" type="number" defaultValue={data?.vitals?.napas ?? ""} />
          </Field>
          <Field label="SpO2" htmlFor="spo2" hint="%">
            <TextInput id="spo2" name="spo2" type="number" defaultValue={data?.vitals?.spo2 ?? ""} />
          </Field>
        </div>
        <div className="mt-4 max-w-xs">
          <Field label="Tekanan Darah" htmlFor="tekanan_darah" hint="opsional, contoh: 100/70">
            <TextInput id="tekanan_darah" name="tekanan_darah" defaultValue={data?.vitals?.tekanan_darah ?? ""} />
          </Field>
        </div>
      </div>

      <Field label="Keadaan Umum" htmlFor="general_appearance">
        <TextArea id="general_appearance" name="general_appearance" defaultValue={data?.general_appearance ?? ""} />
      </Field>
      <Field label="Pemeriksaan Sistemik" htmlFor="systemic_exam">
        <TextArea id="systemic_exam" name="systemic_exam" defaultValue={data?.systemic_exam ?? ""} />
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

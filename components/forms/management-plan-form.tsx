import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Field, TextArea, TextInput } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import type { ManagementPlan } from "@/lib/types/database";

export function ManagementPlanForm({
  action,
  data,
  backHref,
}: {
  action: (formData: FormData) => void;
  data: ManagementPlan | null;
  backHref: string;
}) {
  return (
    <form action={action} className="space-y-4">
      <Field label="Diagnosis" htmlFor="diagnosis">
        <TextInput id="diagnosis" name="diagnosis" defaultValue={data?.diagnosis ?? ""} />
      </Field>
      <Field label="Tatalaksana" htmlFor="treatment_notes" required>
        <TextArea
          id="treatment_notes"
          name="treatment_notes"
          required
          defaultValue={data?.treatment_notes}
          placeholder="Tindakan dan terapi yang diberikan"
        />
      </Field>
      <Field label="Obat" htmlFor="medications" hint="Nama obat, dosis, dan aturan pakai">
        <TextArea id="medications" name="medications" defaultValue={data?.medications ?? ""} />
      </Field>
      <Field label="Rencana Kontrol" htmlFor="follow_up_plan">
        <TextArea id="follow_up_plan" name="follow_up_plan" defaultValue={data?.follow_up_plan ?? ""} />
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

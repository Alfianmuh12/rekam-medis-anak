import { Field, TextInput, TextArea, Select } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import type { Patient } from "@/lib/types/database";

export function PatientForm({
  action,
  patient,
  redirectTo,
  submitLabel = "Simpan Pasien",
}: {
  action: (formData: FormData) => void;
  patient?: Patient;
  redirectTo?: string;
  submitLabel?: string;
}) {
  return (
    <form action={action} className="space-y-4">
      {redirectTo && <input type="hidden" name="redirect_to" value={redirectTo} />}

      <Field label="Nama Lengkap Anak" htmlFor="full_name" required>
        <TextInput
          id="full_name"
          name="full_name"
          required
          defaultValue={patient?.full_name}
          placeholder="Contoh: Aisyah Putri Ramadhani"
        />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Tanggal Lahir" htmlFor="birth_date" required>
          <TextInput
            id="birth_date"
            name="birth_date"
            type="date"
            required
            defaultValue={patient?.birth_date}
          />
        </Field>
        <Field label="Jenis Kelamin" htmlFor="gender" required>
          <Select id="gender" name="gender" required defaultValue={patient?.gender ?? ""}>
            <option value="" disabled>
              Pilih jenis kelamin
            </option>
            <option value="laki-laki">Laki-laki</option>
            <option value="perempuan">Perempuan</option>
          </Select>
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Nama Orang Tua / Wali" htmlFor="parent_name" required>
          <TextInput
            id="parent_name"
            name="parent_name"
            required
            defaultValue={patient?.parent_name}
            placeholder="Nama ayah/ibu/wali"
          />
        </Field>
        <Field label="No. Telepon Orang Tua" htmlFor="parent_phone">
          <TextInput
            id="parent_phone"
            name="parent_phone"
            type="tel"
            defaultValue={patient?.parent_phone ?? ""}
            placeholder="08xx-xxxx-xxxx"
          />
        </Field>
      </div>

      <Field label="Alamat" htmlFor="address">
        <TextArea
          id="address"
          name="address"
          defaultValue={patient?.address ?? ""}
          placeholder="Alamat tempat tinggal"
        />
      </Field>

      <Field label="Catatan Tambahan" htmlFor="notes" hint="Opsional, misal alergi atau kondisi khusus.">
        <TextArea id="notes" name="notes" defaultValue={patient?.notes ?? ""} />
      </Field>

      <div className="flex justify-end gap-2 pt-2">
        <SubmitButton>{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}

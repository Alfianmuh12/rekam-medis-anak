import Link from "next/link";
import { Paperclip, Trash2, ArrowRight, ArrowLeft } from "lucide-react";
import { Field, TextInput, TextArea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { addSupportingExam, deleteSupportingExam } from "@/lib/actions/supporting-exam";

type FileWithUrl = {
  id: string;
  exam_type: string;
  description: string | null;
  file_url: string;
  file_name: string;
  signedUrl: string | null;
};

export function SupportingExamForm({
  visitId,
  files,
  backHref,
}: {
  visitId: string;
  files: FileWithUrl[];
  backHref: string;
}) {
  const uploadAction = addSupportingExam.bind(null, visitId);

  return (
    <div className="space-y-5">
      <form action={uploadAction} className="space-y-4" encType="multipart/form-data">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Jenis Pemeriksaan" htmlFor="exam_type" required>
            <TextInput
              id="exam_type"
              name="exam_type"
              required
              placeholder="Contoh: Rontgen thorax, Lab darah, USG"
            />
          </Field>
          <Field label="File (gambar/PDF)" htmlFor="file" required>
            <input
              id="file"
              name="file"
              type="file"
              required
              accept="image/*,application/pdf"
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </Field>
        </div>
        <Field label="Catatan" htmlFor="description" hint="Opsional">
          <TextArea id="description" name="description" />
        </Field>
        <div className="flex justify-end">
          <SubmitButton variant="secondary">
            <Paperclip className="h-3.5 w-3.5" />
            Unggah Pemeriksaan
          </SubmitButton>
        </div>
      </form>

      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((f) => {
            const removeAction = deleteSupportingExam.bind(null, f.id, f.file_url, visitId);
            return (
              <li key={f.id} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
                <div className="flex items-center gap-2 min-w-0">
                  <Paperclip className="h-4 w-4 shrink-0 text-ink-300" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink-900">{f.exam_type}</p>
                    <p className="truncate text-xs text-ink-500">{f.file_name}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {f.signedUrl && (
                    <a
                      href={f.signedUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-surface-muted"
                    >
                      Lihat
                    </a>
                  )}
                  <form action={removeAction}>
                    <button
                      type="submit"
                      className="rounded-lg p-1.5 text-ink-300 transition hover:bg-danger-500/10 hover:text-danger-500"
                      aria-label="Hapus file"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex items-center justify-between pt-1">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali
        </Link>
        <Link
          href={`/dashboard/input/${visitId}?step=4`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-700"
        >
          Lanjut ke Penatalaksanaan
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

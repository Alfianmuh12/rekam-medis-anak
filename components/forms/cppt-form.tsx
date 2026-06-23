import Link from "next/link";
import { CheckCircle2, Trash2, FileText, ArrowLeft } from "lucide-react";
import { Field, TextArea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { addCpptNote, deleteCpptNote } from "@/lib/actions/cppt";
import { finishVisit } from "@/lib/actions/visits";
import { formatDateTime } from "@/lib/utils/format";
import type { CpptNote } from "@/lib/types/database";

export function CpptForm({
  visitId,
  notes,
  backHref,
}: {
  visitId: string;
  notes: CpptNote[];
  backHref: string;
}) {
  const addAction = addCpptNote.bind(null, visitId);
  const finishAction = finishVisit.bind(null, visitId);

  return (
    <div className="space-y-5">
      <form action={addAction} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="S — Subjective" htmlFor="subjective">
            <TextArea id="subjective" name="subjective" placeholder="Keluhan/perkembangan menurut pasien/orang tua" />
          </Field>
          <Field label="O — Objective" htmlFor="objective">
            <TextArea id="objective" name="objective" placeholder="Temuan pemeriksaan objektif" />
          </Field>
          <Field label="A — Assessment" htmlFor="assessment">
            <TextArea id="assessment" name="assessment" placeholder="Penilaian/diagnosis kerja" />
          </Field>
          <Field label="P — Planning" htmlFor="planning">
            <TextArea id="planning" name="planning" placeholder="Rencana tindak lanjut" />
          </Field>
        </div>
        <div className="flex justify-end">
          <SubmitButton variant="secondary">
            <FileText className="h-3.5 w-3.5" />
            Tambah Catatan SOAP
          </SubmitButton>
        </div>
      </form>

      {notes.length > 0 && (
        <ul className="space-y-3">
          {notes.map((note) => {
            const removeAction = deleteCpptNote.bind(null, note.id, visitId);
            return (
              <li key={note.id} className="rounded-xl border border-border p-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs text-ink-500">{formatDateTime(note.created_at)}</p>
                  <form action={removeAction}>
                    <button
                      type="submit"
                      className="rounded-lg p-1 text-ink-300 transition hover:bg-danger-500/10 hover:text-danger-500"
                      aria-label="Hapus catatan"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
                <dl className="space-y-1 text-sm">
                  {note.subjective && (
                    <p><span className="font-medium text-ink-700">S:</span> <span className="text-ink-900">{note.subjective}</span></p>
                  )}
                  {note.objective && (
                    <p><span className="font-medium text-ink-700">O:</span> <span className="text-ink-900">{note.objective}</span></p>
                  )}
                  {note.assessment && (
                    <p><span className="font-medium text-ink-700">A:</span> <span className="text-ink-900">{note.assessment}</span></p>
                  )}
                  {note.planning && (
                    <p><span className="font-medium text-ink-700">P:</span> <span className="text-ink-900">{note.planning}</span></p>
                  )}
                </dl>
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex items-center justify-between border-t border-border pt-4">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali
        </Link>
        <form action={finishAction}>
          <SubmitButton>
            <CheckCircle2 className="h-3.5 w-3.5" />
            Selesaikan Kunjungan
          </SubmitButton>
        </form>
      </div>
    </div>
  );
}

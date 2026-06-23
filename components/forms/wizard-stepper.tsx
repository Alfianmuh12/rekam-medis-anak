import Link from "next/link";
import { clsx } from "clsx";
import { Check } from "lucide-react";

const STEPS = [
  { step: 1, label: "Anamnesis" },
  { step: 2, label: "Pemeriksaan Fisik" },
  { step: 3, label: "Penunjang" },
  { step: 4, label: "Penatalaksanaan" },
  { step: 5, label: "CPPT SOAP" },
];

export function WizardStepper({
  visitId,
  currentStep,
  completed,
}: {
  visitId: string;
  currentStep: number;
  completed: Record<number, boolean>;
}) {
  return (
    <div className="flex items-center overflow-x-auto rounded-2xl border border-border bg-surface p-3">
      {STEPS.map((s, i) => {
        const isDone = completed[s.step];
        const isCurrent = currentStep === s.step;
        return (
          <div key={s.step} className="flex shrink-0 items-center">
            <Link
              href={`/dashboard/input/${visitId}?step=${s.step}`}
              className={clsx(
                "flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition",
                isCurrent
                  ? "bg-brand-600 text-white"
                  : isDone
                  ? "bg-brand-50 text-brand-700"
                  : "text-ink-500 hover:bg-surface-muted"
              )}
            >
              <span
                className={clsx(
                  "flex h-5 w-5 items-center justify-center rounded-full text-[11px]",
                  isCurrent
                    ? "bg-white/20"
                    : isDone
                    ? "bg-brand-100"
                    : "bg-surface-muted"
                )}
              >
                {isDone ? <Check className="h-3 w-3" /> : s.step}
              </span>
              {s.label}
            </Link>
            {i < STEPS.length - 1 && <div className="mx-1 h-px w-4 bg-border" />}
          </div>
        );
      })}
    </div>
  );
}

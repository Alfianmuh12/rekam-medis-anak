import { clsx } from "clsx";
import type { LucideIcon } from "lucide-react";

export function StatCard({
  label,
  value,
  suffix,
  icon: Icon,
  tone = "brand",
}: {
  label: string;
  value: string | number;
  suffix?: string;
  icon: LucideIcon;
  tone?: "brand" | "accent";
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-ink-500">{label}</p>
        <div
          className={clsx(
            "flex h-8 w-8 items-center justify-center rounded-lg",
            tone === "brand" ? "bg-brand-50 text-brand-600" : "bg-accent-100 text-accent-600"
          )}
        >
          <Icon className="h-4 w-4" strokeWidth={2.25} />
        </div>
      </div>
      <p className="readout mt-3 text-3xl font-semibold text-ink-900">
        {value}
        {suffix && <span className="ml-1 text-sm font-normal text-ink-500">{suffix}</span>}
      </p>
    </div>
  );
}

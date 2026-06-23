import { clsx } from "clsx";

type Tone = "ok" | "warn" | "danger" | "info" | "neutral" | "brand";

const toneClasses: Record<Tone, string> = {
  ok: "bg-ok-500/10 text-ok-500",
  warn: "bg-warn-500/10 text-warn-500",
  danger: "bg-danger-500/10 text-danger-500",
  info: "bg-accent-500/10 text-accent-600",
  neutral: "bg-surface-muted text-ink-500",
  brand: "bg-brand-50 text-brand-700",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

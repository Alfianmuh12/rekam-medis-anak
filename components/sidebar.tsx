"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import {
  LayoutDashboard,
  Users,
  ClipboardPlus,
  History,
  LineChart,
  Activity,
} from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/patients", label: "Data Anak", icon: Users },
  { href: "/dashboard/input", label: "Input Rekam Medis", icon: ClipboardPlus },
  { href: "/dashboard/visits", label: "Riwayat Kunjungan", icon: History },
  { href: "/dashboard/analytics", label: "Analisa", icon: LineChart },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 flex-col border-r border-border bg-surface md:flex">
      <div className="flex items-center gap-2 px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
          <Activity className="h-5 w-5" strokeWidth={2.25} />
        </div>
        <div>
          <p className="text-sm font-semibold leading-tight text-ink-900">Rekam Medis</p>
          <p className="text-xs leading-tight text-ink-500">Anak</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {NAV.map((item) => {
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-brand-50 text-brand-700"
                  : "text-ink-500 hover:bg-surface-muted hover:text-ink-900"
              )}
            >
              <Icon className="h-4 w-4" strokeWidth={2.1} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-5 py-4">
        <svg viewBox="0 0 200 40" className="w-full opacity-60">
          <polyline
            points="0,34 30,28 60,22 90,18 120,12 150,8 200,2"
            fill="none"
            stroke="var(--brand-300)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
        <p className="mt-1 text-[11px] text-ink-300">Setiap kunjungan, satu titik pertumbuhan.</p>
      </div>
    </aside>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { LayoutDashboard, Users, ClipboardPlus, History, LineChart } from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/patients", label: "Data Anak", icon: Users },
  { href: "/dashboard/input", label: "Input", icon: ClipboardPlus },
  { href: "/dashboard/visits", label: "Riwayat", icon: History },
  { href: "/dashboard/analytics", label: "Analisa", icon: LineChart },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="no-print sticky top-0 z-10 flex gap-1 overflow-x-auto border-b border-border bg-surface px-3 py-2 md:hidden">
      {NAV.map((item) => {
        const active =
          item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={clsx(
              "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium",
              active ? "bg-brand-50 text-brand-700" : "text-ink-500"
            )}
          >
            <Icon className="h-3.5 w-3.5" strokeWidth={2.1} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

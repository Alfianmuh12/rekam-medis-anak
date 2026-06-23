import { logout } from "@/app/login/actions";
import { LogOut } from "lucide-react";

export function Topbar({ email }: { email: string | undefined }) {
  return (
    <header className="app-topbar flex items-center justify-between border-b border-border bg-surface px-6 py-3.5">
      <div>
        <p className="text-xs text-ink-500">Selamat datang,</p>
        <p className="text-sm font-medium text-ink-900">{email ?? "Dokter"}</p>
      </div>
      <form action={logout}>
        <button
          type="submit"
          className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-ink-700 transition hover:bg-surface-muted"
        >
          <LogOut className="h-3.5 w-3.5" strokeWidth={2.1} />
          Keluar
        </button>
      </form>
    </header>
  );
}

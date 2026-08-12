import { Link } from "@tanstack/react-router";
import { Activity, Inbox, ListChecks, BarChart3 } from "lucide-react";
import type { ReactNode } from "react";

const NAV = [
  { to: "/", label: "Flags", icon: Activity },
  { to: "/intake", label: "Data intake", icon: Inbox },
  { to: "/feedback", label: "Feedback log", icon: ListChecks },
  { to: "/summary", label: "Weekly summary", icon: BarChart3 },
] as const;

export function AppShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-primary">
              <Activity className="h-4 w-4 text-primary-foreground" strokeWidth={2.6} />
            </span>
            <span className="font-display text-[15px] font-bold tracking-tight">
              Moser<span className="text-primary"> Pulse</span>
            </span>
          </Link>
          <nav className="flex items-center gap-1">
            {NAV.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                activeOptions={{ exact: to === "/" }}
                className="flex items-center gap-2 rounded-sm px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "bg-secondary text-foreground" }}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-xs text-muted-foreground">
            <span className="hidden font-mono uppercase tracking-widest sm:inline">
              Northgate Phase 2
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-foreground">
              PR
            </span>
          </div>
        </div>
      </header>

      <div className="border-b border-border grid-noise">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold">{title}</h1>
              {subtitle ? (
                <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{subtitle}</p>
              ) : null}
            </div>
            {actions}
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-7xl px-6 py-6 text-xs text-muted-foreground">
          Moser Pulse — MVP prototype. Read-only and advisory; all data shown is sample pilot data.
        </div>
      </footer>
    </div>
  );
}

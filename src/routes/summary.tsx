import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/pulse/AppShell";
import { usePulse } from "@/lib/pulse-store";

export const Route = createFileRoute("/summary")({
  head: () => ({
    meta: [
      { title: "Weekly summary — Moser Pulse" },
      {
        name: "description",
        content:
          "Pilot KPIs for Moser Pulse: precision, novel catch rate, lead time gained and false positive rate at a glance.",
      },
      { property: "og:title", content: "Weekly summary — Moser Pulse" },
      {
        property: "og:description",
        content: "Was this useful? The KPI view that decides whether the pilot continues.",
      },
    ],
  }),
  component: SummaryPage,
});

function SummaryPage() {
  const { flags, reviews } = usePulse();
  const rows = Object.values(reviews);
  const total = rows.length;
  const valid = rows.filter((r) => r.verdict === "valid");
  const fp = rows.filter((r) => r.verdict === "false_positive");
  const novel = valid.filter((r) => !r.alreadyKnown);
  const pct = (n: number, d: number) => (d === 0 ? "—" : `${Math.round((n / d) * 100)}%`);
  const avgLead = valid.length
    ? Math.round(
        valid.reduce((a, r) => a + (flags.find((f) => f.id === r.flagId)?.leadTimeDays ?? 0), 0) /
          valid.length,
      )
    : 0;

  const kpis = [
    { label: "Precision", value: pct(valid.length, total), target: "Target ≥ 50%" },
    { label: "Novel catch rate", value: pct(novel.length, valid.length), target: "1–2 is a win" },
    {
      label: "Lead time gained",
      value: valid.length ? `+${avgLead} days` : "—",
      target: "Any positive lead time",
    },
    { label: "False positive rate", value: pct(fp.length, total), target: "Watch the trajectory" },
  ];

  return (
    <AppShell
      title="Weekly summary"
      subtitle="Week 31 · Northgate Phase 2. Lightweight read on whether the detection is earning trust."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-md border border-border bg-card p-5">
            <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              {k.label}
            </div>
            <div className="mt-2 font-display text-3xl font-bold text-primary">{k.value}</div>
            <div className="mt-1 text-xs text-muted-foreground">{k.target}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <div className="rounded-md border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">This week</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <Row label="New flags raised" value={String(flags.length)} />
            <Row label="Reviewed" value={`${total} of ${flags.length}`} />
            <Row label="Confirmed valid" value={String(valid.length)} />
            <Row label="False positives" value={String(fp.length)} />
            <Row label="Review time spent" value="11 min" />
          </ul>
        </div>
        <div className="rounded-md border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Decision framing</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            At the end of the pilot the KPI table above drives one of three calls: continue and
            expand the data sources, continue with tuned thresholds, or stop. The most persuasive
            number is usually consistent positive lead time on flags that were not already
            top-of-mind.
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            v1 stays read-only and advisory — no automated actions, no notifications to other
            stakeholders.
          </p>
        </div>
      </div>
    </AppShell>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex items-center justify-between border-b border-border pb-2 last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold">{value}</span>
    </li>
  );
}

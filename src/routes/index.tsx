import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AlertTriangle, Filter, RefreshCw, Search } from "lucide-react";
import { AppShell } from "@/components/pulse/AppShell";
import { MiniTrend, SeverityDot, TypeTag, VerdictBadge } from "@/components/pulse/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { JOURNEY_META, type Flag, type JourneyType, type Verdict } from "@/lib/pulse-data";
import { usePulse } from "@/lib/pulse-store";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Flags — Moser Pulse Early-Warning" },
      {
        name: "description",
        content:
          "Moser Pulse surfaces recurring coordination issues, change-order clusters and blocker-language drift on construction projects, days before they escalate.",
      },
      { property: "og:title", content: "Flags — Moser Pulse Early-Warning" },
      {
        property: "og:description",
        content:
          "A short, reviewable list of early-warning flags with the evidence behind each one.",
      },
    ],
  }),
  component: FlagsPage,
});

const FILTERS: (JourneyType | "all")[] = ["all", "A", "B", "C"];

function FlagsPage() {
  const { flags, reviews, runAnalysis, analysing, lastRunAt } = usePulse();
  const [filter, setFilter] = useState<JourneyType | "all">("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Flag | null>(null);

  const visible = useMemo(
    () =>
      flags.filter(
        (f) =>
          (filter === "all" || f.type === filter) &&
          (query.trim() === "" ||
            `${f.title} ${f.zone} ${f.trade}`.toLowerCase().includes(query.toLowerCase())),
      ),
    [flags, filter, query],
  );

  const reviewed = Object.keys(reviews).length;

  return (
    <AppShell
      title="Early-warning flags"
      subtitle="Three detection passes across meeting minutes, the RFI log, change orders and daily site reports. Review each flag and mark whether it was a genuine catch."
      actions={
        <div className="flex flex-wrap items-center gap-3 mt-4 sm:mt-0">
          <div className="text-left sm:text-right text-xs text-muted-foreground mr-auto sm:mr-0">
            <div className="font-mono uppercase tracking-widest">Last run</div>
            <div>{lastRunAt ? new Date(lastRunAt).toISOString().split('T')[0] : "never"}</div>
          </div>
          <Button
            onClick={() => {
              runAnalysis();
              toast.success("Detection passes queued", {
                description: "Re-scanning meetings, RFIs, change orders and daily reports.",
              });
            }}
            disabled={analysing}
            className="w-full sm:w-auto"
          >
            <RefreshCw className={cn("h-4 w-4", analysing && "animate-spin")} />
            {analysing ? "Running…" : "Re-run detection"}
          </Button>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Open flags" value={String(flags.length - reviewed)} />
        <Stat label="Reviewed" value={`${reviewed} / ${flags.length}`} />
        <Stat
          label="Avg lead time"
          value={flags.length > 0 ? `${Math.round(flags.reduce((a, f) => a + f.leadTimeDays, 0) / flags.length)} days` : "0 days"}
        />
        <Stat label="Sources connected" value="4" />
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-1 rounded-sm border border-border p-1 w-full sm:w-auto">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-sm px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap flex-1 sm:flex-none",
                filter === f
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {f === "all" ? "All journeys" : `${f} · ${JOURNEY_META[f].short}`}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-auto sm:min-w-[220px] flex-1">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by zone, trade or topic"
            className="pl-9 w-full"
          />
        </div>
        <span className="flex items-center gap-2 text-xs text-muted-foreground w-full sm:w-auto justify-end">
          <Filter className="h-3.5 w-3.5" /> {visible.length} shown
        </span>
      </div>

      <div className="mt-5 space-y-3">
        {visible.map((flag) => {
          const review = reviews[flag.id];
          return (
            <article
              key={flag.id}
              className="group cursor-pointer rounded-md border border-border bg-card p-5 transition-colors hover:border-primary/50"
              onClick={() => setOpen(flag)}
            >
              <div className="flex flex-wrap items-center gap-3">
                <TypeTag type={flag.type} />
                <SeverityDot severity={flag.severity} />
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  {flag.zone} · {flag.trade}
                </span>
                <span className="ml-auto font-mono text-[10px] text-muted-foreground">
                  {flag.id} · raised {flag.raisedOn}
                </span>
              </div>
              <h3 className="mt-3 text-lg font-semibold">{flag.title}</h3>
              <p className="mt-1.5 max-w-3xl text-sm text-muted-foreground">{flag.summary}</p>
              <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-muted-foreground">
                <span>
                  <span className="text-foreground">{flag.evidence.length}</span> pieces of evidence
                </span>
                <span>
                  Est. lead time <span className="text-primary">+{flag.leadTimeDays} days</span>
                </span>
                <span>Confidence {Math.round(flag.confidence * 100)}%</span>
                {review ? (
                  <VerdictBadge verdict={review.verdict} />
                ) : (
                  <span className="flex items-center gap-1.5 text-primary">
                    <AlertTriangle className="h-3.5 w-3.5" /> Needs review
                  </span>
                )}
              </div>
            </article>
          );
        })}
        {visible.length === 0 && (
          <p className="rounded-md border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            No flags match this filter.
          </p>
        )}
      </div>

      <FlagSheet flag={open} onClose={() => setOpen(null)} />
    </AppShell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-card p-5">
      <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {label}
      </div>
      <div className="mt-2 font-display text-2xl font-bold">{value}</div>
    </div>
  );
}

function FlagSheet({ flag, onClose }: { flag: Flag | null; onClose: () => void }) {
  const { reviews, reviewFlag } = usePulse();
  const existing = flag ? reviews[flag.id] : undefined;
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [known, setKnown] = useState(false);
  const [impact, setImpact] = useState<"yes" | "no" | "maybe" | null>(null);
  const [note, setNote] = useState("");

  if (!flag) return null;
  const current = verdict ?? existing?.verdict ?? null;

  return (
    <Sheet
      open={!!flag}
      onOpenChange={(o) => {
        if (!o) {
          onClose();
          setVerdict(null);
          setKnown(false);
          setImpact(null);
          setNote("");
        }
      }}
    >
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader className="space-y-3">
          <TypeTag type={flag.type} />
          <SheetTitle className="text-xl">{flag.title}</SheetTitle>
          <p className="text-sm text-muted-foreground">{flag.summary}</p>
        </SheetHeader>

        <div className="space-y-8 px-4 pb-10">
          <div className="grid grid-cols-3 gap-3">
            <MiniStat label="Lead time" value={`+${flag.leadTimeDays}d`} />
            <MiniStat label="Confidence" value={`${Math.round(flag.confidence * 100)}%`} />
            <MiniStat
              label={flag.type === "A" ? "RFI status" : "Severity"}
              value={flag.type === "A" ? (flag.rfiStatus ?? "none") : flag.severity}
            />
          </div>

          {flag.trend && (
            <section>
              <h4 className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                Trend vs baseline
              </h4>
              <div className="mt-3 rounded-md border border-border bg-card p-4">
                <MiniTrend data={flag.trend} />
              </div>
            </section>
          )}

          <section>
            <h4 className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Supporting evidence
            </h4>
            <ul className="mt-3 space-y-3">
              {flag.evidence.map((e, i) => (
                <li key={i} className="rounded-md border border-border bg-card p-4">
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    <span>{e.source}</span>
                    <span>{e.date}</span>
                  </div>
                  <p className="mt-2 border-l-2 border-primary/60 pl-3 text-sm">“{e.quote}”</p>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h4 className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Your review
            </h4>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  ["valid", "Valid catch"],
                  ["known", "Already knew"],
                  ["false_positive", "False positive"],
                ] as const
              ).map(([v, label]) => (
                <button
                  key={v}
                  onClick={() => {
                    setVerdict(v);
                    setKnown(v === "known");
                  }}
                  className={cn(
                    "rounded-sm border px-3 py-2 text-xs font-medium transition-colors",
                    current === v
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border text-muted-foreground hover:text-foreground",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            {current === "valid" && (
              <div className="mt-4">
                <p className="text-xs text-muted-foreground">
                  Would earlier visibility have changed the outcome?
                </p>
                <div className="mt-2 flex gap-2">
                  {(["yes", "maybe", "no"] as const).map((o) => (
                    <button
                      key={o}
                      onClick={() => setImpact(o)}
                      className={cn(
                        "rounded-sm border px-3 py-1.5 text-xs capitalize",
                        impact === o
                          ? "border-primary text-primary"
                          : "border-border text-muted-foreground",
                      )}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Notes — likely root cause, how much earlier this surfaced, etc."
              className="mt-4"
              rows={3}
            />

            <Button
              className="mt-4 w-full"
              disabled={!current}
              onClick={() => {
                if (!current) return;
                reviewFlag({
                  flagId: flag.id,
                  verdict: current,
                  alreadyKnown: known || current === "known",
                  wouldHaveChanged: impact,
                  note,
                  reviewedAt: new Date().toISOString(),
                });
                toast.success(`${flag.id} logged as feedback`);
                onClose();
              }}
            >
              Save review
            </Button>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-card p-3">
      <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 text-sm font-semibold capitalize">{value}</div>
    </div>
  );
}

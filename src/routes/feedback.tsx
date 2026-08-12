import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/pulse/AppShell";
import { VerdictBadge } from "@/components/pulse/bits";
import { Button } from "@/components/ui/button";
import { usePulse } from "@/lib/pulse-store";
import { JOURNEY_META } from "@/lib/pulse-data";

export const Route = createFileRoute("/feedback")({
  head: () => ({
    meta: [
      { title: "Feedback log — Moser Pulse" },
      {
        name: "description",
        content:
          "Every reviewer verdict on a Moser Pulse flag, captured as the evaluation dataset for the pilot.",
      },
      { property: "og:title", content: "Feedback log — Moser Pulse" },
      {
        property: "og:description",
        content: "The reviewer verdict trail that becomes the pilot's ground truth.",
      },
    ],
  }),
  component: FeedbackPage,
});

function FeedbackPage() {
  const { reviews, flags, clearReview } = usePulse();
  const rows = Object.values(reviews).sort((a, b) => b.reviewedAt.localeCompare(a.reviewedAt));

  return (
    <AppShell
      title="Feedback log"
      subtitle="Each mark Priya makes is stored here. This is the evaluation dataset the pilot is judged on."
    >
      {rows.length === 0 ? (
        <p className="rounded-md border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
          No reviews yet — open a flag and mark it valid, already known or a false positive.
        </p>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => {
            const flag = flags.find((f) => f.id === r.flagId);
            if (!flag) return null;
            return (
              <div key={r.flagId} className="rounded-md border border-border bg-card p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    {flag.id} · Journey {flag.type} · {JOURNEY_META[flag.type].short}
                  </span>
                  <VerdictBadge verdict={r.verdict} />
                  <span className="ml-auto font-mono text-[10px] text-muted-foreground">
                    {new Date(r.reviewedAt).toISOString().split('T')[0]}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-semibold">{flag.title}</h3>
                <div className="mt-2 flex flex-wrap gap-5 text-xs text-muted-foreground">
                  <span>Already known: {r.alreadyKnown ? "yes" : "no"}</span>
                  <span>Would have changed outcome: {r.wouldHaveChanged ?? "—"}</span>
                  <span>Lead time claimed: +{flag.leadTimeDays} days</span>
                </div>
                {r.note && <p className="mt-3 text-sm">{r.note}</p>}
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-3 -ml-3"
                  onClick={() => clearReview(r.flagId)}
                >
                  Undo review
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}

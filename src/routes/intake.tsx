import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, FileText, Loader2, UploadCloud } from "lucide-react";
import { AppShell } from "@/components/pulse/AppShell";
import { Button } from "@/components/ui/button";
import { usePulse } from "@/lib/pulse-store";
import type { SourceFile } from "@/lib/pulse-data";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/intake")({
  head: () => ({
    meta: [
      { title: "Data intake — Moser Pulse" },
      {
        name: "description",
        content:
          "Batch-upload meeting minutes, the RFI log, change orders and daily site reports into Moser Pulse. No new site paperwork required.",
      },
      { property: "og:title", content: "Data intake — Moser Pulse" },
      {
        property: "og:description",
        content: "Batch upload of the four pilot data sources — no live integrations needed.",
      },
    ],
  }),
  component: IntakePage,
});

const KINDS: { kind: SourceFile["kind"]; hint: string; sample: string }[] = [
  { kind: "Meeting minutes", hint: "PDF, DOCX or plain text", sample: "coordination-minutes.pdf" },
  { kind: "RFI log", hint: "CSV export from your RFI tool", sample: "rfi-log-export.csv" },
  { kind: "Change order log", hint: "CSV — zone, trade, date, cost", sample: "change-orders.csv" },
  { kind: "Daily site reports", hint: "Free text, as already written", sample: "daily-reports.zip" },
];

function IntakePage() {
  const { sources, addSource, markSourceProcessed } = usePulse();
  const [dragging, setDragging] = useState<string | null>(null);

  function simulateUpload(kind: SourceFile["kind"], name: string) {
    const id = `s-${Date.now()}`;
    addSource({
      id,
      name,
      kind,
      records: Math.floor(20 + Math.random() * 180),
      status: "processing",
    });
    toast.info(`Ingesting ${name}`);
    window.setTimeout(() => {
      markSourceProcessed(id);
      toast.success(`${name} processed`, { description: "Included in the next detection run." });
    }, 2200);
  }

  return (
    <AppShell
      title="Data intake"
      subtitle="Batch uploads only for the pilot — the site team keeps writing reports exactly as they do today."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {KINDS.map((k) => (
          <div
            key={k.kind}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(k.kind);
            }}
            onDragLeave={() => setDragging(null)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(null);
              const f = e.dataTransfer.files?.[0];
              simulateUpload(k.kind, f ? f.name : k.sample);
            }}
            className={cn(
              "rounded-md border border-dashed border-border bg-card p-6 transition-colors",
              dragging === k.kind && "border-primary bg-secondary",
            )}
          >
            <div className="flex items-center gap-3">
              <UploadCloud className="h-5 w-5 text-primary" />
              <div>
                <h3 className="text-base font-semibold">{k.kind}</h3>
                <p className="text-xs text-muted-foreground">{k.hint}</p>
              </div>
            </div>
            <div className="mt-5 flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => simulateUpload(k.kind, k.sample)}>
                Choose file
              </Button>
              <span className="text-xs text-muted-foreground">or drop it here</span>
            </div>
          </div>
        ))}
      </div>

      <h2 className="mt-10 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        Connected sources
      </h2>
      <div className="mt-3 divide-y divide-border overflow-hidden rounded-md border border-border bg-card">
        {sources.map((s) => (
          <div key={s.id} className="flex items-center gap-4 px-5 py-4">
            <FileText className="h-4 w-4 text-muted-foreground" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{s.name}</div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {s.kind} · {s.records} records
              </div>
            </div>
            {s.status === "processing" ? (
              <span className="flex items-center gap-2 text-xs text-primary">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Processing
              </span>
            ) : (
              <span className="flex items-center gap-2 text-xs text-ok">
                <CheckCircle2 className="h-3.5 w-3.5" /> Processed
              </span>
            )}
          </div>
        ))}
      </div>
    </AppShell>
  );
}

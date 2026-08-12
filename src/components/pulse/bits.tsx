import { JOURNEY_META, type Flag } from "@/lib/pulse-data";
import { cn } from "@/lib/utils";

export function TypeTag({ type }: { type: Flag["type"] }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-secondary px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
      <span className="text-primary">{type}</span>
      {JOURNEY_META[type].label}
    </span>
  );
}

export function SeverityDot({ severity }: { severity: Flag["severity"] }) {
  return (
    <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          severity === "high" && "bg-destructive",
          severity === "medium" && "bg-warn",
          severity === "low" && "bg-muted-foreground",
        )}
      />
      {severity}
    </span>
  );
}

export function VerdictBadge({ verdict }: { verdict: "valid" | "known" | "false_positive" }) {
  const map = {
    valid: { label: "Valid catch", cls: "border-ok/40 text-ok" },
    known: { label: "Already knew", cls: "border-warn/40 text-warn" },
    false_positive: { label: "False positive", cls: "border-destructive/40 text-destructive" },
  } as const;
  const v = map[verdict];
  return (
    <span className={cn("rounded-sm border px-2 py-0.5 text-[11px] font-medium", v.cls)}>
      {v.label}
    </span>
  );
}

export function MiniTrend({ data }: { data: { label: string; value: number; baseline: number }[] }) {
  const max = data.length > 0 ? Math.max(...data.map((d) => Math.max(d.value, d.baseline))) : 1;
  const safeMax = max <= 0 ? 1 : max;
  return (
    <div className="flex h-16 items-end gap-1.5">
      {data.map((d) => (
        <div key={d.label} className="flex flex-1 flex-col items-center gap-1">
          <div className="relative flex h-14 w-full items-end">
            <div
              className="w-full rounded-t-sm bg-primary/80"
              style={{ height: `${(d.value / safeMax) * 100}%` }}
            />
            <div
              className="absolute left-0 w-full border-t border-dashed border-muted-foreground/60"
              style={{ bottom: `${(d.baseline / safeMax) * 100}%` }}
            />
          </div>
          <span className="font-mono text-[9px] text-muted-foreground">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

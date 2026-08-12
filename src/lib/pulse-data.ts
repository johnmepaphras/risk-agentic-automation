export type JourneyType = "A" | "B" | "C";
export type Verdict = "valid" | "known" | "false_positive";

export type Evidence = {
  date: string;
  source: string;
  quote: string;
};

export type Flag = {
  id: string;
  type: JourneyType;
  title: string;
  summary: string;
  zone: string;
  trade: string;
  severity: "high" | "medium" | "low";
  raisedOn: string;
  leadTimeDays: number;
  confidence: number;
  rfiStatus?: "none" | "open" | "closed";
  evidence: Evidence[];
  trend?: { label: string; value: number; baseline: number }[];
};

export const JOURNEY_META: Record<
  JourneyType,
  { label: string; short: string; description: string }
> = {
  A: {
    label: "Recurring — Unresolved",
    short: "Meetings vs RFI log",
    description:
      "Same coordination topic raised in 3+ meetings with no matching closed RFI.",
  },
  B: {
    label: "Change Order Cluster",
    short: "CO rate vs baseline",
    description:
      "Change orders concentrating in a zone/trade above the project's own baseline.",
  },
  C: {
    label: "Blocker Language Drift",
    short: "Daily report sentiment",
    description:
      "Rising frequency of blocker phrasing in daily site reports over a rolling window.",
  },
};

export const FLAGS: Flag[] = [
  {
    id: "F-104",
    type: "A",
    title: "Duct clash — Zone 3 corridor, ceiling void",
    summary:
      "Raised in 4 consecutive coordination meetings across 3 weeks. No RFI has ever been logged against the clash; MEP and ceiling grid sequencing keeps slipping.",
    zone: "Zone 3",
    trade: "MEP",
    severity: "high",
    raisedOn: "2026-08-10",
    leadTimeDays: 19,
    confidence: 0.86,
    rfiStatus: "none",
    evidence: [
      {
        date: "2026-07-16",
        source: "Coordination minutes #22",
        quote:
          "Ceiling void in Zone 3 corridor too tight for the main supply duct — MEP to re-check against structural.",
      },
      {
        date: "2026-07-23",
        source: "Coordination minutes #23",
        quote: "Zone 3 duct routing still unresolved, awaiting revised layout.",
      },
      {
        date: "2026-07-30",
        source: "Coordination minutes #24",
        quote:
          "Corridor services clash carried forward again — ceiling contractor cannot start L2.",
      },
      {
        date: "2026-08-06",
        source: "Coordination minutes #25",
        quote: "Duct vs sprinkler main in Zone 3 — decision needed this week.",
      },
    ],
  },
  {
    id: "F-103",
    type: "B",
    title: "Change orders trending above normal — Zone 5 / Electrical",
    summary:
      "11 change orders raised against Zone 5 electrical in the trailing 4 weeks versus a project baseline of 3. Cost exposure of the window is £84k.",
    zone: "Zone 5",
    trade: "Electrical",
    severity: "high",
    raisedOn: "2026-08-09",
    leadTimeDays: 12,
    confidence: 0.79,
    evidence: [
      {
        date: "2026-08-04",
        source: "CO-2214",
        quote: "Additional containment to L3 riser — not shown on issued drawings (£12,400).",
      },
      {
        date: "2026-08-01",
        source: "CO-2209",
        quote: "Relocation of distribution board, Zone 5 plantroom (£9,850).",
      },
      {
        date: "2026-07-28",
        source: "CO-2201",
        quote: "Rework of small power layout following client fit-out change (£21,300).",
      },
    ],
    trend: [
      { label: "Wk 27", value: 2, baseline: 3 },
      { label: "Wk 28", value: 3, baseline: 3 },
      { label: "Wk 29", value: 4, baseline: 3 },
      { label: "Wk 30", value: 7, baseline: 3 },
      { label: "Wk 31", value: 11, baseline: 3 },
    ],
  },
  {
    id: "F-102",
    type: "C",
    title: "Rising blocker language — Zone 2 / Fit-out",
    summary:
      "27 blocker-phrase mentions in daily reports over the last 14 days against a baseline of 9. Dominated by 'waiting on material' and 'awaiting instruction'.",
    zone: "Zone 2",
    trade: "Fit-out",
    severity: "medium",
    raisedOn: "2026-08-07",
    leadTimeDays: 9,
    confidence: 0.72,
    evidence: [
      {
        date: "2026-08-06",
        source: "Daily report — Zone 2",
        quote: "Plasterboard delivery still not on site, gang stood down after lunch.",
      },
      {
        date: "2026-08-04",
        source: "Daily report — Zone 2",
        quote: "Awaiting instruction on door schedule revision before frames can be set.",
      },
      {
        date: "2026-08-01",
        source: "Daily report — Zone 2",
        quote: "Pending clarification on skirting detail — held off second fix.",
      },
    ],
    trend: [
      { label: "Wk 27", value: 8, baseline: 9 },
      { label: "Wk 28", value: 9, baseline: 9 },
      { label: "Wk 29", value: 12, baseline: 9 },
      { label: "Wk 30", value: 15, baseline: 9 },
      { label: "Wk 31", value: 27, baseline: 9 },
    ],
  },
  {
    id: "F-101",
    type: "A",
    title: "Lift shaft handover date queried repeatedly",
    summary:
      "Lift installer availability raised in 3 meetings. An RFI exists but has sat open for 22 days with no response recorded.",
    zone: "Core B",
    trade: "Lifts",
    severity: "medium",
    raisedOn: "2026-08-05",
    leadTimeDays: 7,
    confidence: 0.64,
    rfiStatus: "open",
    evidence: [
      {
        date: "2026-07-17",
        source: "Progress meeting #14",
        quote: "Lift shaft not ready for installer mobilisation, date to be confirmed.",
      },
      {
        date: "2026-07-31",
        source: "Progress meeting #15",
        quote: "Still no confirmed handover date for Core B shaft.",
      },
      {
        date: "2026-08-05",
        source: "Progress meeting #16",
        quote: "Installer warning of a 4-week reslot if shaft is not released.",
      },
    ],
  },
  {
    id: "F-100",
    type: "C",
    title: "Access blocked mentions — Zone 1 / Groundworks",
    summary:
      "Short-lived spike in access-related blocker language. Frequency has already returned toward baseline in the last 4 days.",
    zone: "Zone 1",
    trade: "Groundworks",
    severity: "low",
    raisedOn: "2026-07-29",
    leadTimeDays: 4,
    confidence: 0.51,
    evidence: [
      {
        date: "2026-07-28",
        source: "Daily report — Zone 1",
        quote: "Crane oversail restriction blocked access to the east apron this morning.",
      },
      {
        date: "2026-07-26",
        source: "Daily report — Zone 1",
        quote: "Access blocked by material laydown, resolved after 2 hours.",
      },
    ],
    trend: [
      { label: "Wk 28", value: 3, baseline: 4 },
      { label: "Wk 29", value: 6, baseline: 4 },
      { label: "Wk 30", value: 9, baseline: 4 },
      { label: "Wk 31", value: 5, baseline: 4 },
    ],
  },
];

export type SourceFile = {
  id: string;
  name: string;
  kind: "Meeting minutes" | "RFI log" | "Change order log" | "Daily site reports";
  records: number;
  status: "processed" | "processing";
};

export const INITIAL_SOURCES: SourceFile[] = [
  {
    id: "s1",
    name: "coordination-minutes-jul-aug.pdf",
    kind: "Meeting minutes",
    records: 12,
    status: "processed",
  },
  { id: "s2", name: "rfi-log-export.csv", kind: "RFI log", records: 148, status: "processed" },
  {
    id: "s3",
    name: "change-orders-2026.csv",
    kind: "Change order log",
    records: 214,
    status: "processed",
  },
  {
    id: "s4",
    name: "daily-reports-wk27-31.zip",
    kind: "Daily site reports",
    records: 96,
    status: "processed",
  },
];

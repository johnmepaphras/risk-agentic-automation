import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { FLAGS, INITIAL_SOURCES, type Flag, type SourceFile, type Verdict } from "./pulse-data";

export type Review = {
  flagId: string;
  verdict: Verdict;
  alreadyKnown: boolean;
  wouldHaveChanged: "yes" | "no" | "maybe" | null;
  note: string;
  reviewedAt: string;
};

type Ctx = {
  flags: Flag[];
  sources: SourceFile[];
  reviews: Record<string, Review>;
  reviewFlag: (r: Review) => void;
  clearReview: (flagId: string) => void;
  addSource: (s: SourceFile) => void;
  markSourceProcessed: (id: string) => void;
  runAnalysis: () => void;
  lastRunAt: string | null;
  analysing: boolean;
};

const PulseContext = createContext<Ctx | null>(null);

export function PulseProvider({ children }: { children: ReactNode }) {
  const [sources, setSources] = useState<SourceFile[]>(INITIAL_SOURCES);
  const [reviews, setReviews] = useState<Record<string, Review>>({});
  const [lastRunAt, setLastRunAt] = useState<string | null>("2026-08-11T07:00:00Z");
  const [analysing, setAnalysing] = useState(false);

  const reviewFlag = useCallback((r: Review) => {
    setReviews((prev) => ({ ...prev, [r.flagId]: r }));
  }, []);

  const clearReview = useCallback((flagId: string) => {
    setReviews((prev) => {
      const next = { ...prev };
      delete next[flagId];
      return next;
    });
  }, []);

  const addSource = useCallback((s: SourceFile) => setSources((p) => [s, ...p]), []);

  const markSourceProcessed = useCallback((id: string) => {
    setSources((p) => p.map((s) => (s.id === id ? { ...s, status: "processed" } : s)));
  }, []);

  const runAnalysis = useCallback(() => {
    setAnalysing(true);
    window.setTimeout(() => {
      setAnalysing(false);
      setLastRunAt(new Date().toISOString());
    }, 1800);
  }, []);

  const value = useMemo(
    () => ({
      flags: FLAGS,
      sources,
      reviews,
      reviewFlag,
      clearReview,
      addSource,
      markSourceProcessed,
      runAnalysis,
      lastRunAt,
      analysing,
    }),
    [
      sources,
      reviews,
      reviewFlag,
      clearReview,
      addSource,
      markSourceProcessed,
      runAnalysis,
      lastRunAt,
      analysing,
    ],
  );

  return <PulseContext.Provider value={value}>{children}</PulseContext.Provider>;
}

export function usePulse() {
  const ctx = useContext(PulseContext);
  if (!ctx) throw new Error("usePulse must be used inside PulseProvider");
  return ctx;
}

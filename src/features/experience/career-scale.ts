import type { Job } from "@/core/content/types";

export interface CareerBar {
  readonly left: number;
  readonly width: number;
}

export interface CareerYear {
  readonly year: number;
  readonly left: number;
}

export interface CareerScale {
  readonly bars: readonly CareerBar[];
  readonly years: readonly CareerYear[];
}

function countMonths(yearMonth: string): number {
  const [year = "0", month = "1"] = yearMonth.split("-");
  return Number(year) * 12 + Number(month) - 1;
}

export function buildCareerScale(jobs: readonly Job[], today: Date): CareerScale {
  const now = today.getFullYear() * 12 + today.getMonth() + 1;
  const spans = jobs.map((job) => ({
    start: countMonths(job.start),
    end: job.end === undefined ? now : countMonths(job.end),
  }));
  const first = Math.min(...spans.map((span) => span.start));
  const last = Math.max(...spans.map((span) => span.end));
  const toPercent = (months: number): number => (months / Math.max(1, last - first)) * 100;
  const firstYear = Math.ceil(first / 12);
  const yearCount = Math.max(0, Math.floor((last - 1) / 12) - firstYear + 1);

  return {
    bars: spans.map(({ start, end }) => ({
      left: toPercent(start - first),
      width: toPercent(end - start),
    })),
    years: Array.from({ length: yearCount }, (_, index) => ({
      year: firstYear + index,
      left: toPercent((firstYear + index) * 12 - first),
    })),
  };
}

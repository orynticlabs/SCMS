import { gradeFor } from "@/data/institution";
import type { MarkSheet } from "@/data/exams";

export interface ResultRow {
  sheet: MarkSheet;
  total: number;
  max: number;
  pct: number;
  grade: string;
  passed: boolean;
  failed: string[];
  rank: number;
}

/** Results with rank within the section for one exam. */
export function computeResults(sheets: MarkSheet[], examId: string, classKey?: string): ResultRow[] {
  const rows = sheets
    .filter((s) => s.examId === examId && (!classKey || s.classKey === classKey))
    .map((sheet) => {
      const entries = Object.entries(sheet.marks);
      const total = entries.reduce((a, [, v]) => a + v, 0);
      const max = entries.length * sheet.max;
      const pct = max ? Math.round((total / max) * 1000) / 10 : 0;
      const failed = entries.filter(([, v]) => (v / sheet.max) * 100 < 33).map(([k]) => k);
      return { sheet, total, max, pct, grade: gradeFor(pct).grade, passed: failed.length === 0, failed, rank: 0 };
    })
    .sort((a, b) => b.pct - a.pct);
  rows.forEach((r, i) => (r.rank = i > 0 && rows[i - 1].pct === r.pct ? rows[i - 1].rank : i + 1));
  return rows;
}

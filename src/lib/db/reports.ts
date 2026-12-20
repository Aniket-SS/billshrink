import { getSql, hasDatabase } from "@/lib/db/neon";
import type { OptimizationReport, WorkloadLine } from "@/lib/engine/types";

const REPORT_ID_PATTERN = /^[A-Za-z0-9_-]{6,24}$/;

export interface PublicReportRecord {
  id: string;
  lines: WorkloadLine[];
  report: OptimizationReport;
  createdAt: string;
}

export async function getPublicReportById(id: string): Promise<PublicReportRecord | null> {
  if (!REPORT_ID_PATTERN.test(id) || !hasDatabase()) {
    return null;
  }

  try {
    const sql = getSql();
    const rows = await sql`
      SELECT id, workload_lines, report_data, created_at
      FROM reports
      WHERE id = ${id}
      LIMIT 1
    `;

    const row = rows[0] as
      | {
          id: string;
          workload_lines: WorkloadLine[];
          report_data: OptimizationReport;
          created_at: string | Date;
        }
      | undefined;

    if (!row) {
      return null;
    }

    return {
      id: row.id,
      lines: row.workload_lines,
      report: row.report_data,
      createdAt:
        row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    };
  } catch {
    return null;
  }
}

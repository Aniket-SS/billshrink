import { z } from "zod";
import { WorkloadLineSchema } from "@/lib/engine/types";

export const SPEND_BANDS = [
  "under_500",
  "500_to_2k",
  "2k_to_10k",
  "10k_to_50k",
  "over_50k",
] as const;

export const SaveReportRequestSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(254),
  companyName: z.string().trim().max(120).optional().default(""),
  role: z.string().trim().max(80).optional().default(""),
  spendBand: z.enum(SPEND_BANDS).optional(),
  wantsPriceAlerts: z.boolean().optional().default(false),
  wantsMeterlineCall: z.boolean().optional().default(false),
  /** Hidden honeypot field: real users leave this empty. */
  website: z.string().max(120).optional().default(""),
  lines: z.array(WorkloadLineSchema).min(1).max(10),
});

export type SaveReportRequest = z.infer<typeof SaveReportRequestSchema>;

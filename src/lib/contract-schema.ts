import { z } from "zod";
import { fieldKeys } from "@/lib/contracts";

export const contractFieldSchema = z.object({
  value: z.string().max(2_000).nullable(),
  evidence: z.string().max(2_000).nullable(),
  page: z.number().int().positive().nullable(),
  explanation: z.string().max(1_000).nullable(),
  confidence: z.enum(["high", "medium", "low"]),
});

export const contractRecordSchema = z.object(
  Object.fromEntries(fieldKeys.map((key) => [key, contractFieldSchema])) as Record<
    (typeof fieldKeys)[number],
    typeof contractFieldSchema
  >,
);

import { z } from "zod";

const text = z.object({ ar: z.string().min(1), fr: z.string().min(1) });

export const analysisResult = z.object({
  sentiment: z.enum(["positive", "neutral", "negative", "unclear"]),
  main_issue: text,
  customer_statements: z.array(z.string()),
  customer_objection: text.nullable(),
  hypotheses: z.array(z.object({ text, confidence: z.enum(["low", "medium", "high"]), check: text })),
  product_context: text,
  market_context: text,
  field_action: text,
  evidence: z.array(z.string()),
  uncertainty: text,
  missing_information: z.array(text),
});
export type AnalysisResult = z.infer<typeof analysisResult>;

const CONTEXT_KEYS = [
  "observed_on", "source", "severity", "follow_up_notes",
  "area_id", "product_id", "package_size_id", "feedback_category_id",
] as const;

/** True when the observation changed after it was analysed. */
export const isStale = (a: { source_text: string; source_context: Record<string, unknown> }, o: Record<string, unknown>) =>
  a.source_text !== o.statement || CONTEXT_KEYS.some((k) => (a.source_context?.[k] ?? null) !== (o[k] ?? null));

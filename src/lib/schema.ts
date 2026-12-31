import { z } from "zod";

const id = z.guid();
export const observationSchema = z.object({
  id,
  observed_on: z.iso.date(),
  area_id: id,
  product_id: id,
  package_size_id: id,
  source: z.enum(["retailer", "consumer_via_retailer", "field_observation"]),
  retailer_id: id.nullable(),
  feedback_category_id: id,
  // Not trimmed: the exact original statement is kept.
  statement: z.string().max(5000).refine((s) => s.trim().length > 0),
  severity: z.number().int().min(1).max(3).nullable(),
  follow_up_notes: z.string().max(5000).nullable(),
}).refine((o) => o.source === "field_observation" || o.retailer_id, { path: ["retailer_id"] });

export type ObservationInput = z.infer<typeof observationSchema>;

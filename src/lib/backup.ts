/** Parent tables first, so a restore satisfies every foreign key. */
export const BACKUP_TABLES = [
  "areas", "product_categories", "products", "package_sizes",
  "retailers", "feedback_categories", "observations", "observation_revisions",
  "observation_ai_analyses",
] as const;

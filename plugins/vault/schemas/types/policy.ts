/**
 * schemas/types/policy.ts — Policy frontmatter schema.
 * Folder: coordination/policies/
 */
import { z } from "zod";
import { PolicyStatusEnum, EnforcementEnum } from "../enums.js";

const DateRegex = /^\d{4}-\d{2}-\d{2}$/;

/**
 * A single measurable metric for a policy.
 * id:    machine-readable identifier (snake_case)
 * label: human-readable display name
 * green: criteria string describing the green (healthy) threshold
 * amber: criteria string describing the amber (warning) threshold
 * red:   criteria string describing the red (critical) threshold
 */
export const MetricItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  green: z.string(),
  amber: z.string(),
  red: z.string(),
});
export type MetricItem = z.infer<typeof MetricItemSchema>;

/**
 * Policy-level severity rollup.
 * Maps the aggregate green/amber/red status based on all metric readings.
 */
export const SeverityLevelsSchema = z.object({
  green: z.string(),
  amber: z.string(),
  red: z.string(),
});
export type SeverityLevels = z.infer<typeof SeverityLevelsSchema>;

export const PolicySchema = z
  .object({
    // ── REQUIRED ──────────────────────────────────────────────────────────
    type: z.literal("policy"),
    status: PolicyStatusEnum,

    // ── IMPORTANT ─────────────────────────────────────────────────────────
    policy_id: z.string().optional(),
    enforcement: EnforcementEnum.optional(),
    created: z.string().regex(DateRegex).optional(),

    // ── OPTIONAL ──────────────────────────────────────────────────────────
    tags: z.array(z.string()).optional(),
    domain: z.string().optional(),
    supersedes: z.string().optional(),
    superseded_by: z.string().optional(),

    // ── METRICS (P56-W16) ──────────────────────────────────────────────────
    /** Measurable thresholds for this policy. Empty array = intentionally no metrics. */
    metrics: z.array(MetricItemSchema).optional(),
    /** Policy-level severity rollup — green/amber/red aggregate criteria. */
    severity_levels: SeverityLevelsSchema.optional(),
  })
  .passthrough();

export type Policy = z.infer<typeof PolicySchema>;

/**
 * schemas/types/goal.ts — Goal frontmatter schema.
 * Folder: 10_Goals/
 */
import { z } from "zod";
import { GoalStatusEnum } from "../enums.js";

const DateRegex = /^\d{4}-\d{2}-\d{2}$/;

const KeyResultSchema = z.object({
  id: z.string(),
  label: z.string(),
  project: z.string().optional(),
  target: z.number().optional(),
  progress: z.number().optional(),
});

export const GoalSchema = z
  .object({
    // ── REQUIRED ──────────────────────────────────────────────────────────
    type: z.literal("goal"),
    status: GoalStatusEnum,
    horizon: z
      .string()
      .regex(/^\d{4}-Q[1-4]$/, { message: "Must be YYYY-QN format" }),

    // ── IMPORTANT ─────────────────────────────────────────────────────────
    created: z.string().regex(DateRegex).optional(),

    // ── STRUCTURED ────────────────────────────────────────────────────────
    key_results: z.array(KeyResultSchema).optional(),

    // ── OPTIONAL ──────────────────────────────────────────────────────────
    tags: z.array(z.string()).optional(),
    domain: z.string().optional(),

    // ── AUTO-MANAGED ──────────────────────────────────────────────────────
    completed_date: z.string().regex(DateRegex).optional(),
  })
  .passthrough();

export type Goal = z.infer<typeof GoalSchema>;

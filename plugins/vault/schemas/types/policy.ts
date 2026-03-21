/**
 * schemas/types/policy.ts — Policy frontmatter schema.
 * Folder: coordination/policies/
 */
import { z } from "zod";
import { PolicyStatusEnum, EnforcementEnum } from "../enums.js";

const DateRegex = /^\d{4}-\d{2}-\d{2}$/;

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
  })
  .passthrough();

export type Policy = z.infer<typeof PolicySchema>;

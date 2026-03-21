/**
 * schemas/types/area.ts — Area frontmatter schema.
 * Folder: 30_Areas/
 */
import { z } from "zod";
import { AreaStatusEnum } from "../enums.js";

const DateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const AreaSchema = z
  .object({
    // ── REQUIRED ──────────────────────────────────────────────────────────
    type: z.literal("area"),

    // ── IMPORTANT ─────────────────────────────────────────────────────────
    status: AreaStatusEnum.optional(),
    created: z.string().regex(DateRegex).optional(),

    // ── OPTIONAL ──────────────────────────────────────────────────────────
    projects: z.array(z.string()).optional(),
    resources: z.array(z.string()).optional(),
    tags: z.array(z.string()).optional(),
    domain: z.string().optional(),

    // ── AUTO-MANAGED ──────────────────────────────────────────────────────
    last_reviewed: z.string().regex(DateRegex).optional(),
    review_cycle: z
      .enum(["monthly", "quarterly", "manual"])
      .optional(),
    hibernated: z.boolean().optional(),
  })
  .passthrough();

export type Area = z.infer<typeof AreaSchema>;

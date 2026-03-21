/**
 * schemas/types/research.ts — Research / Science frontmatter schema.
 * Folder: 60_Science/
 */
import { z } from "zod";
import { ResearchStatusEnum } from "../enums.js";

const DateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const ResearchSchema = z
  .object({
    // ── REQUIRED ──────────────────────────────────────────────────────────
    type: z.literal("research"),
    status: ResearchStatusEnum,

    // ── IMPORTANT ─────────────────────────────────────────────────────────
    category: z.string().optional(),
    created: z.string().regex(DateRegex).optional(),
    related_projects: z.array(z.string()).optional(),

    // ── OPTIONAL ──────────────────────────────────────────────────────────
    tags: z.array(z.string()).optional(),
    domain: z.string().optional(),

    // ── AUTO-MANAGED ──────────────────────────────────────────────────────
    concluded_date: z.string().regex(DateRegex).optional(),
    blocked: z.boolean().optional(),
    parked: z.boolean().optional(),
    derived_project_suggested: z.boolean().optional(),
  })
  .passthrough();

export type Research = z.infer<typeof ResearchSchema>;

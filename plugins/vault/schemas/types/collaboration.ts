/**
 * schemas/types/collaboration.ts — Collaboration frontmatter schema.
 * Folder: 50_Collab/
 */
import { z } from "zod";
import { CollabStatusEnum } from "../enums.js";

const DateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const CollaborationSchema = z
  .object({
    // ── REQUIRED ──────────────────────────────────────────────────────────
    type: z.literal("collaboration"),
    status: CollabStatusEnum,
    partner: z.string(),

    // ── IMPORTANT ─────────────────────────────────────────────────────────
    created: z.string().regex(DateRegex).optional(),
    related_projects: z.array(z.string()).optional(),

    // ── OPTIONAL ──────────────────────────────────────────────────────────
    patreonURL: z.string().url().optional(),
    contactEmail: z.string().email().optional(),
    tags: z.array(z.string()).optional(),
    domain: z.string().optional(),

    // ── AUTO-MANAGED ──────────────────────────────────────────────────────
    last_activity: z.string().optional(),
    next_meeting: z.string().regex(DateRegex).optional(),
  })
  .passthrough();

export type Collaboration = z.infer<typeof CollaborationSchema>;

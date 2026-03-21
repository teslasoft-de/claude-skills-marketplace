/**
 * schemas/types/adr.ts — Architecture Decision Record frontmatter schema.
 * Folder: 40_Resources/architecture/
 */
import { z } from "zod";
import { AdrStatusEnum } from "../enums.js";

const DateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const AdrSchema = z
  .object({
    // ── REQUIRED ──────────────────────────────────────────────────────────
    type: z.literal("adr"),
    status: AdrStatusEnum,

    // ── IMPORTANT ─────────────────────────────────────────────────────────
    date: z.string().regex(DateRegex).optional(),
    project: z.string().optional(),

    // ── OPTIONAL ──────────────────────────────────────────────────────────
    session: z.string().optional(),
    tags: z.array(z.string()).optional(),
    domain: z.string().optional(),
  })
  .passthrough();

export type Adr = z.infer<typeof AdrSchema>;

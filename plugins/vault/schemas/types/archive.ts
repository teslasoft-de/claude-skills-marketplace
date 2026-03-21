/**
 * schemas/types/archive.ts — Archive frontmatter schema.
 * Folder: 90_Archive/
 */
import { z } from "zod";

const DateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const ArchiveSchema = z
  .object({
    // ── REQUIRED ──────────────────────────────────────────────────────────
    type: z.literal("archive"),

    // ── OPTIONAL ──────────────────────────────────────────────────────────
    original_type: z.string().optional(),
    archived_date: z.string().regex(DateRegex).optional(),
    archived_from: z.string().optional(),
    project: z.string().optional(),
    tags: z.array(z.string()).optional(),
    domain: z.string().optional(),
  })
  .passthrough();

export type Archive = z.infer<typeof ArchiveSchema>;

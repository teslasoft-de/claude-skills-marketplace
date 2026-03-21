/**
 * schemas/types/resource.ts — Resource frontmatter schema.
 * Folder: 40_Resources/
 */
import { z } from "zod";

const DateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const ResourceSchema = z
  .object({
    // ── REQUIRED ──────────────────────────────────────────────────────────
    type: z.literal("resource"),

    // ── IMPORTANT ─────────────────────────────────────────────────────────
    category: z.string().optional(), // AI | Engineering | IoT | Hosting | etc.

    // ── OPTIONAL ──────────────────────────────────────────────────────────
    repoPath: z.string().optional(),
    created: z.string().regex(DateRegex).optional(),
    status: z.literal("active").optional(),
    tags: z.array(z.string()).optional(),
    domain: z.string().optional(),

    // ── AUTO-MANAGED ──────────────────────────────────────────────────────
    last_verified: z.string().regex(DateRegex).optional(),
    depth: z.enum(["reference", "deep-dive"]).optional(),
    outdated: z.boolean().optional(),
  })
  .passthrough();

export type Resource = z.infer<typeof ResourceSchema>;

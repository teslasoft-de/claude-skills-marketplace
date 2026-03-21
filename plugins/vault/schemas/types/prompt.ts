/**
 * schemas/types/prompt.ts — Prompt file frontmatter schema.
 * Used for .prompts/*.prompt.md files (LR-PRM-001 templates).
 */
import { z } from "zod";

const DateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const PromptSchema = z
  .object({
    // ── REQUIRED ──────────────────────────────────────────────────────────
    type: z.literal("prompt"),

    // ── OPTIONAL ──────────────────────────────────────────────────────────
    title: z.string().optional(),
    created: z.string().regex(DateRegex).optional(),
    tags: z.array(z.string()).optional(),
    domain: z.string().optional(),
    version: z.string().optional(),
  })
  .passthrough();

export type Prompt = z.infer<typeof PromptSchema>;

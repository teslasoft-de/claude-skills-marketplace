/**
 * schemas/types/idea.ts — Idea frontmatter schema.
 * Folder: 00_Inbox/
 */
import { z } from "zod";
import { IdeaStatusEnum, PriorityEnum } from "../enums.js";

const DateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const IdeaSchema = z
  .object({
    // ── REQUIRED ──────────────────────────────────────────────────────────
    type: z.literal("idea"),
    status: IdeaStatusEnum,

    // ── OPTIONAL ──────────────────────────────────────────────────────────
    project: z.string().optional(),
    priority: z
      .union([PriorityEnum, z.enum(["P1", "P2", "P3"])])
      .optional(),
    created: z.string().regex(DateRegex).optional(),
    source: z.string().optional(),
    tags: z.array(z.string()).optional(),
    domain: z.string().optional(),
  })
  .passthrough();

export type Idea = z.infer<typeof IdeaSchema>;

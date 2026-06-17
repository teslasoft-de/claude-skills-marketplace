/**
 * schemas/types/project.ts — Project frontmatter schema.
 * Folder: 20_Projects/
 */
import { z } from "zod";
import { ProjectStatusEnum, PriorityEnum } from "../enums.js";

const DateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const ProjectSchema = z
  .object({
    // ── REQUIRED ──────────────────────────────────────────────────────────
    type: z.literal("project"),
    status: ProjectStatusEnum,
    goal: z.array(z.string()).optional(), // Wikilinks to parent goals

    // ── IMPORTANT ─────────────────────────────────────────────────────────
    project: z
      .string()
      .regex(/^P\d+-/, { message: "Must start with P##-" })
      .optional(),
    created: z.string().regex(DateRegex).optional(),
    repoPath: z.string().optional(),

    // ── OPTIONAL ──────────────────────────────────────────────────────────
    tags: z.array(z.string()).optional(),
    priority: PriorityEnum.optional(),
    title: z.string().optional(),
    domain: z.string().optional(),
    // Per-project session counter selector (vault-metadata §7.7) — read by
    // resolveSessionNamespace + pnpm session:open to route the counter + CHR buckets.
    session_namespace: z
      .string()
      .regex(/^P\d+$/, { message: "Must be a P## project id" })
      .optional(),
    project_slug: z.string().optional(), // Customer/project slug (e.g. falke-tek)

    // ── AUTO-MANAGED ──────────────────────────────────────────────────────
    last_activity: z.string().optional(),
  })
  .passthrough();

export type Project = z.infer<typeof ProjectSchema>;

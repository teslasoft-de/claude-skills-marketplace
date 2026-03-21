/**
 * schemas/types/project-master.ts — Project Master file frontmatter schema.
 * Location: 00_Inbox/P{N}-{Name}/P{N}-Master.md
 */
import { z } from "zod";
import { ProjectMasterStatusEnum, PhaseEnum, PriorityEnum } from "../enums.js";

const DateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const ProjectMasterSchema = z
  .object({
    // ── REQUIRED ──────────────────────────────────────────────────────────
    type: z.literal("project-master"),
    project: z.string().regex(/^P\d+-/, { message: "Must start with P##-" }),
    status: ProjectMasterStatusEnum,

    // ── AUTO-MANAGED ──────────────────────────────────────────────────────
    created: z.string().regex(DateRegex).optional(),
    last_activity: z.string().optional(),
    checkpoint_count: z.number().int().nonnegative().optional(),
    last_commit: z.string().optional(),
    phase: PhaseEnum.optional(),
    blocked: z.boolean().optional(),
    priority: PriorityEnum.optional(),
    tags: z.array(z.string()).optional(),
    domain: z.string().optional(),
  })
  .passthrough();

export type ProjectMaster = z.infer<typeof ProjectMasterSchema>;

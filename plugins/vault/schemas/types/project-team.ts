/**
 * schemas/types/project-team.ts — Project Team file frontmatter schema.
 * Location: 00_Inbox/P{N}-{Name}/P{N}-Team.md
 *
 * Referenced by inbox work items via `assigned_team` frontmatter field.
 * Defines team composition and execution modes per phase (phase_roles).
 */
import { z } from "zod";
import { ProjectTeamStatusEnum, PhaseEnum } from "../enums.js";

const DateRegex = /^\d{4}-\d{2}-\d{2}$/;

/** Maps each CI-001 phase to the role responsible for it. */
const PhaseRolesSchema = z
  .object({
    collect: z.string().optional(),
    analyze: z.string().optional(),
    implement: z.string().optional(),
    verify: z.string().optional(),
    integrate: z.string().optional(),
  })
  .passthrough();

export const ProjectTeamSchema = z
  .object({
    // ── REQUIRED ──────────────────────────────────────────────────────────
    type: z.literal("project-team"),
    project: z.string().regex(/^P\d+-/, { message: "Must start with P##-" }),
    status: ProjectTeamStatusEnum,

    // ── IMPORTANT ─────────────────────────────────────────────────────────
    created: z.string().regex(DateRegex).optional(),

    // ── OPTIONAL ──────────────────────────────────────────────────────────
    phase_roles: PhaseRolesSchema.optional(),
    tags: z.array(z.string()).optional(),
    domain: z.string().optional(),
  })
  .passthrough();

export type ProjectTeam = z.infer<typeof ProjectTeamSchema>;

/**
 * schemas/types/skill.ts — Skill frontmatter schema (vault 70_Skills/ only).
 *
 * NOTE: This is for vault personal skill notes, NOT SDL agent skills
 * (.claude/skills/ use a different schema with version, triggers, etc.).
 */
import { z } from "zod";
import { SkillLevelEnum } from "../enums.js";

const DateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const SkillSchema = z
  .object({
    // ── REQUIRED ──────────────────────────────────────────────────────────
    type: z.literal("skill"),
    level: SkillLevelEnum,

    // ── IMPORTANT ─────────────────────────────────────────────────────────
    created: z.string().regex(DateRegex).optional(),

    // ── OPTIONAL ──────────────────────────────────────────────────────────
    related_areas: z.array(z.string()).optional(),
    related_goals: z.array(z.string()).optional(),
    tags: z.array(z.string()).optional(),
    domain: z.string().optional(),

    // ── AUTO-MANAGED ──────────────────────────────────────────────────────
    last_practiced: z.string().regex(DateRegex).optional(),
  })
  .passthrough();

export type Skill = z.infer<typeof SkillSchema>;

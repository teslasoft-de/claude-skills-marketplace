/**
 * schemas/enums.ts — Shared Zod enums for all PARA frontmatter schemas.
 *
 * Canonical source: vault-metadata v2.2.0 (P56-W10 Phase 1)
 * Consumers: all schemas/types/*.ts, validation/validator.ts
 */
import { z } from "zod";

// ── Type discriminator ──────────────────────────────────────────────────────

export const TypeEnum = z.enum([
  "inbox",
  "goal",
  "project",
  "area",
  "resource",
  "adr",
  "collaboration",
  "research",
  "skill",
  "project-master",
  "project-team",
  "idea",
  "archive",
  "policy",
  "context-packet",
  "prompt",
]);

export type TypeEnumValue = z.infer<typeof TypeEnum>;

// ── CI-001 phases ───────────────────────────────────────────────────────────

export const PhaseEnum = z.enum([
  "collect",
  "analyze",
  "implement",
  "verify",
  "integrate",
]);

export type Phase = z.infer<typeof PhaseEnum>;

// ── Enforcement levels ──────────────────────────────────────────────────────

export const EnforcementEnum = z.enum(["BLOCK", "WARN", "ASK", "ADVISORY"]);

export type Enforcement = z.infer<typeof EnforcementEnum>;

// ── Status enums per PARA type ──────────────────────────────────────────────

export const InboxStatusEnum = z.enum(["pending", "active", "blocked", "done"]);

export const GoalStatusEnum = z.enum([
  "planning",
  "active",
  "reviewing",
  "completed",
  "partial",
]);

export const ProjectStatusEnum = z.enum([
  "planning",
  "active",
  "on-hold",
  "completed",
]);

export const AreaStatusEnum = z.enum(["active", "hibernating"]);

export const CollabStatusEnum = z.enum([
  "planning",
  "active",
  "paused",
  "completed",
]);

export const ResearchStatusEnum = z.enum([
  "exploring",
  "active",
  "blocked",
  "parked",
  "concluded",
  "integrated",
]);

export const AdrStatusEnum = z.enum([
  "proposed",
  "accepted",
  "deprecated",
  "superseded",
]);

export const PolicyStatusEnum = z.enum(["draft", "active", "deprecated"]);

export const IdeaStatusEnum = z.enum(["active", "processed", "archived"]);

export const ArchiveStatusEnum = z.enum(["archived"]);

export const ProjectMasterStatusEnum = z.enum(["active", "completed"]);

export const ProjectTeamStatusEnum = z.enum(["active", "completed"]);

// ── Priority / execution / boot / skill enums ───────────────────────────────

export const PriorityEnum = z.enum([
  "urgent-important",
  "important",
  "urgent",
  "normal",
]);

export const ExecutionModeEnum = z.enum([
  "parallel-session",
  "single-session",
  "async",
]);

export const BootTierEnum = z.enum(["standalone", "team", "fleet"]);

export const SkillLevelEnum = z.enum([
  "novice",
  "developing",
  "proficient",
  "expert",
  "master",
]);

// ── Gate status ─────────────────────────────────────────────────────────────

export const GateStatusEnum = z.enum(["PASS", "WARN", "BLOCK"]);

/**
 * schemas/index.ts — PARA Frontmatter Schema Registry.
 *
 * Single entry point for all PARA Zod schemas. vault-mcp imports from here
 * (or from the Docker-mounted path) to validate vault note frontmatter.
 *
 * Source of truth: vault-metadata v2.2.0 (P56-W10 Phase 1)
 */
import { z } from "zod";

// ── Enums (re-exported for consumer use) ────────────────────────────────────
export * from "./enums.js";

// ── Type schemas ────────────────────────────────────────────────────────────
export { InboxModelBSchema, InboxModelASchema } from "./types/inbox.js";
export type { InboxModelB, InboxModelA } from "./types/inbox.js";

export { GoalSchema } from "./types/goal.js";
export type { Goal } from "./types/goal.js";

export { ProjectSchema } from "./types/project.js";
export type { Project } from "./types/project.js";

export { AreaSchema } from "./types/area.js";
export type { Area } from "./types/area.js";

export { ResourceSchema } from "./types/resource.js";
export type { Resource } from "./types/resource.js";

export { CollaborationSchema } from "./types/collaboration.js";
export type { Collaboration } from "./types/collaboration.js";

export { ResearchSchema } from "./types/research.js";
export type { Research } from "./types/research.js";

export { SkillSchema } from "./types/skill.js";
export type { Skill } from "./types/skill.js";

export { AdrSchema } from "./types/adr.js";
export type { Adr } from "./types/adr.js";

export { ProjectMasterSchema } from "./types/project-master.js";
export type { ProjectMaster } from "./types/project-master.js";

export { ProjectTeamSchema } from "./types/project-team.js";
export type { ProjectTeam } from "./types/project-team.js";

export { IdeaSchema } from "./types/idea.js";
export type { Idea } from "./types/idea.js";

export { PolicySchema, MetricItemSchema, SeverityLevelsSchema } from "./types/policy.js";
export type { Policy, MetricItem, SeverityLevels } from "./types/policy.js";

export { ArchiveSchema } from "./types/archive.js";
export type { Archive } from "./types/archive.js";

export { ContextPacketSchema } from "./types/context-packet.js";
export type { ContextPacket } from "./types/context-packet.js";

export { PromptSchema } from "./types/prompt.js";
export type { Prompt } from "./types/prompt.js";

// ── Domain workflow config ───────────────────────────────────────────────────
export { DOMAIN_REGISTRY, getDomainConfig } from "./domain/index.js";
export type { DomainWorkflowConfig } from "./domain/workflow.js";

// ── Health threshold config ──────────────────────────────────────────────────
export { HealthThresholdsSchema, DEFAULT_HEALTH_THRESHOLDS } from "./health/thresholds.js";
export type { HealthThresholds } from "./health/thresholds.js";

// ── Schema Registry ─────────────────────────────────────────────────────────

import { InboxModelBSchema, InboxModelASchema } from "./types/inbox.js";
import { GoalSchema } from "./types/goal.js";
import { ProjectSchema } from "./types/project.js";
import { AreaSchema } from "./types/area.js";
import { ResourceSchema } from "./types/resource.js";
import { CollaborationSchema } from "./types/collaboration.js";
import { ResearchSchema } from "./types/research.js";
import { SkillSchema } from "./types/skill.js";
import { AdrSchema } from "./types/adr.js";
import { ProjectMasterSchema } from "./types/project-master.js";
import { ProjectTeamSchema } from "./types/project-team.js";
import { IdeaSchema } from "./types/idea.js";
import { PolicySchema, MetricItemSchema, SeverityLevelsSchema } from "./types/policy.js";
import { ArchiveSchema } from "./types/archive.js";
import { ContextPacketSchema } from "./types/context-packet.js";
import { PromptSchema } from "./types/prompt.js";

export type SchemaRegistry = Record<string, z.ZodSchema>;

/**
 * Canonical registry mapping PARA type strings to their Zod schemas.
 * Used by vault-mcp validation/loader.ts at startup.
 */
export const SCHEMA_REGISTRY: SchemaRegistry = {
  inbox: InboxModelBSchema,
  "inbox-model-a": InboxModelASchema,
  goal: GoalSchema,
  project: ProjectSchema,
  area: AreaSchema,
  resource: ResourceSchema,
  collaboration: CollaborationSchema,
  research: ResearchSchema,
  skill: SkillSchema,
  adr: AdrSchema,
  "project-master": ProjectMasterSchema,
  "project-team": ProjectTeamSchema,
  idea: IdeaSchema,
  policy: PolicySchema,
  archive: ArchiveSchema,
  "context-packet": ContextPacketSchema,
  prompt: PromptSchema,
};

/**
 * Look up the Zod schema for a given PARA type.
 * Returns null for Model A items (no `type` field) and unknown types.
 */
export function getSchemaForType(type: string | undefined): z.ZodSchema | null {
  if (!type) return null; // Model A items have no type field
  return SCHEMA_REGISTRY[type] ?? null;
}

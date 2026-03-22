/**
 * schemas/health/thresholds.ts — PARA Health Threshold Schema.
 *
 * Defines configurable threshold values for all 7 PARA health categories
 * consumed by ParaHealthWidget. All fields optional — schema defaults apply
 * when a field is omitted from widget config.
 *
 * Usage:
 *   import { HealthThresholdsSchema, DEFAULT_HEALTH_THRESHOLDS } from "./health/thresholds";
 */
import { z } from "zod";

// ── Per-category threshold schemas ──────────────────────────────────────────

const GoalThresholdsSchema = z.object({
  /** Days before goal horizon expiry that triggers amber status */
  horizonWarningDays: z.number().int().positive().default(14),
});

const ResourceThresholdsSchema = z.object({
  /** Days since last_verified before a resource is considered stale */
  staleDays: z.number().int().positive().default(180),
  /** Max stale resources before escalating from amber to red */
  staleAmberMax: z.number().int().nonnegative().default(5),
});

const SkillThresholdsSchema = z.object({
  /** Months since last practice before a skill is considered rusty */
  rustyMonths: z.number().int().positive().default(12),
  /** Max rusty skills before escalating from amber to red */
  rustyAmberMax: z.number().int().nonnegative().default(2),
});

const InboxThresholdsSchema = z.object({
  /** Inbox count at which amber status begins */
  defaultBacklogThreshold: z.number().int().positive().default(10),
  /** Multiplier applied to threshold for red escalation (count > threshold * redMultiplier) */
  redMultiplier: z.number().positive().default(2),
});

const LinksThresholdsSchema = z.object({
  /** Max broken links before escalating from amber to red */
  brokenAmberMax: z.number().int().nonnegative().default(3),
});

const AreasThresholdsSchema = z.object({
  /** Days overdue before amber status (< this = amber) */
  overdueAmberDays: z.number().int().positive().default(14),
  /** Days overdue before red status (>= this = red) */
  overdueRedDays: z.number().int().positive().default(14),
});

const ProjectsThresholdsSchema = z.object({
  /** Ratio of orphaned/total at which red status is triggered (1.0 = all orphaned) */
  orphanedRedRatio: z.number().min(0).max(1).default(1.0),
});

// ── Top-level schema ─────────────────────────────────────────────────────────

export const HealthThresholdsSchema = z.object({
  goals: GoalThresholdsSchema.default({}),
  resources: ResourceThresholdsSchema.default({}),
  skills: SkillThresholdsSchema.default({}),
  inbox: InboxThresholdsSchema.default({}),
  links: LinksThresholdsSchema.default({}),
  areas: AreasThresholdsSchema.default({}),
  projects: ProjectsThresholdsSchema.default({}),
});

export type HealthThresholds = z.infer<typeof HealthThresholdsSchema>;

/**
 * Default threshold values — parsed from the schema with no overrides.
 * Consumers can use this directly or call HealthThresholdsSchema.parse({})
 * to get the same result with full type safety.
 */
export const DEFAULT_HEALTH_THRESHOLDS: HealthThresholds =
  HealthThresholdsSchema.parse({});

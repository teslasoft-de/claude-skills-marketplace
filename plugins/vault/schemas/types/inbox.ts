/**
 * schemas/types/inbox.ts — Inbox frontmatter schemas (Model A + Model B).
 *
 * Model B: CI-001 phased work items — the primary schema for work items.
 * Model A: GTD quick-capture items — NO `type` field (absence distinguishes from B).
 */
import { z } from "zod";
import {
  InboxStatusEnum,
  PriorityEnum,
  ExecutionModeEnum,
  PhaseEnum,
  BootTierEnum,
  GateStatusEnum,
} from "../enums.js";

const DateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const InboxModelBSchema = z
  .object({
    // ── REQUIRED ──────────────────────────────────────────────────────────
    type: z.literal("inbox"),
    status: InboxStatusEnum,
    project: z.string().regex(/^P\d+-/, { message: "Must start with P##-" }),

    // ── IMPORTANT ─────────────────────────────────────────────────────────
    priority: PriorityEnum.optional(),
    execution_mode: ExecutionModeEnum.optional(),
    assigned_role: z.string().optional(),
    assigned_team: z.string().optional(),
    phase: PhaseEnum.optional(),
    created: z
      .string()
      .regex(DateRegex, { message: "Must be YYYY-MM-DD" })
      .optional(),

    // ── OPTIONAL ──────────────────────────────────────────────────────────
    depends_on: z.string().optional(),
    tags: z.array(z.string()).optional(),
    policy_refs: z.array(z.string()).optional(),
    boot_tier: BootTierEnum.optional(),
    working_set: z.string().optional(),
    // Session-notes variant fields
    session_date: z.string().optional(),
    branch: z.string().optional(),
    // Cross-cutting workflow routing
    domain: z.string().optional(),

    // ── AUTO-MANAGED ──────────────────────────────────────────────────────
    last_activity: z.string().optional(),
    checkpoint_count: z.number().int().nonnegative().optional(),
    last_commit: z.string().optional(),
    dispatched_to: z.string().optional(),
    completed_session: z.string().optional(),
    completed_date: z.string().regex(DateRegex).optional(),
    commits: z.string().optional(),
    blocked: z.boolean().optional(),
    gate_status: GateStatusEnum.nullable().optional(),
  })
  .passthrough();

export type InboxModelB = z.infer<typeof InboxModelBSchema>;

/** Model A has NO `type` field — absence of `type: inbox` distinguishes from Model B. */
export const InboxModelASchema = z
  .object({
    captured: z.string(),
    processed: z.boolean(),
    tags: z.array(z.string()).optional(),
    domain: z.string().optional(),
  })
  .passthrough();

export type InboxModelA = z.infer<typeof InboxModelASchema>;

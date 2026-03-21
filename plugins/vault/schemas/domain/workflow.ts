/**
 * schemas/domain/workflow.ts — Domain workflow configuration types.
 *
 * Runner implementation is deferred to P60+. This file defines the interface only.
 * The validation library uses DomainWorkflowConfig to resolve phase sequences and
 * role overrides when validatePhaseTransition() is called with a domain.
 */
import { z } from "zod";
import { PhaseEnum, EnforcementEnum } from "../enums.js";

export type Phase = z.infer<typeof PhaseEnum>;
export type Enforcement = z.infer<typeof EnforcementEnum>;

export interface PhaseConfig {
  name: Phase;
  /** If false, this phase may be skipped (e.g. hotfix skips analyze). */
  required: boolean;
  /** Auto-advance to next phase when conditions met (future feature). */
  auto_advance?: boolean;
  /** Named runner for this phase (future — P60+). */
  runner?: string;
}

export interface RunnerConfig {
  /** Runner identifier */
  name: string;
  /** Runtime type — implementation deferred to P60+ */
  type: "standard" | "ollama" | "nexus" | "custom";
  /** HTTP endpoint for custom runners */
  endpoint?: string;
  /** ollama model name */
  model?: string;
  /** Nexus: always-on rendering */
  continuous?: boolean;
}

export interface DomainValidationRule {
  field: string;
  constraint: z.ZodSchema;
  enforcement: "BLOCK" | "WARN";
}

export interface DomainWorkflowConfig {
  domain: string;
  /** Ordered phase sequence — may omit optional phases */
  phases: PhaseConfig[];
  /** Specialized execution backends (future — P60+) */
  runners?: RunnerConfig[];
  /** Override default phase roles for this domain */
  phase_roles_override?: Partial<Record<Phase, string>>;
  /** Extra validation constraints for this domain */
  validation_rules?: DomainValidationRule[];
}

/**
 * schemas/domain/index.ts — Domain registry + default workflow configurations.
 *
 * Phase 1 scope: _default and infrastructure domains only.
 * Extension: Add new domains to DOMAIN_REGISTRY before DOMAIN_REGISTRY export.
 */
import type { DomainWorkflowConfig } from "./workflow.js";

export const DOMAIN_REGISTRY: Record<string, DomainWorkflowConfig> = {
  // Standard CI-001 with default roles — used when no domain is specified
  _default: {
    domain: "_default",
    phases: [
      { name: "collect", required: true },
      { name: "analyze", required: true },
      { name: "implement", required: true },
      { name: "verify", required: true },
      { name: "integrate", required: true },
    ],
  },

  // Infrastructure: analyze is optional for hotfixes
  infrastructure: {
    domain: "infrastructure",
    phases: [
      { name: "collect", required: true },
      { name: "analyze", required: false }, // Skippable for hotfixes
      { name: "implement", required: true },
      { name: "verify", required: true },
      { name: "integrate", required: true },
    ],
    phase_roles_override: {
      implement: "developer",
    },
  },

  // AI: ollama microtask runner between phases (runner implementation deferred to P60+)
  ai: {
    domain: "ai",
    phases: [
      { name: "collect", required: true },
      { name: "analyze", required: true, runner: "ollama-classify" },
      { name: "implement", required: true },
      { name: "verify", required: true },
      { name: "integrate", required: true },
    ],
    runners: [
      { name: "ollama-classify", type: "ollama", model: "qwen2.5:7b" },
    ],
  },
};

export function getDomainConfig(domain?: string): DomainWorkflowConfig {
  if (!domain) return DOMAIN_REGISTRY._default;
  return DOMAIN_REGISTRY[domain] ?? DOMAIN_REGISTRY._default;
}

export type { DomainWorkflowConfig } from "./workflow.js";

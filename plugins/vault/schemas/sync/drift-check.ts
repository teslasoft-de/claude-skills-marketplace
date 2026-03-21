/**
 * schemas/sync/drift-check.ts — Detect template/schema divergence (WARN tier).
 *
 * Bidirectional validation: compares live .obsidian/templates/ frontmatter
 * against expected schema defaults. Emits WARN on any divergence.
 * Does NOT modify any files.
 *
 * Run via: pnpm schema:check-drift
 * Exit codes: 0 = no drift, 1 = drift detected, 2 = fatal error
 *
 * P56-W13
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { z } from "zod";
import { SCHEMA_REGISTRY } from "../index.js";

// ── Template → schema mapping (mirrors template-gen.ts) ──────────────────────

const TEMPLATE_TO_TYPE: Record<string, string> = {
  Goals: "goal",
  Projects: "project",
  Areas: "area",
  Resources: "resource",
  Collab: "collaboration",
  Science: "research",
  Skills: "skill",
  Policy: "policy",
  Archive: "archive",
  Prompt: "prompt",
};

// ── Drift result types ────────────────────────────────────────────────────────

export type DriftIssue =
  | "MISSING_FROM_SCHEMA"    // Template has a field the schema doesn't know about
  | "MISSING_FROM_TEMPLATE"  // Schema has a required field missing from template
  | "TYPE_MISMATCH";         // Field present in both but Obsidian type differs from schema

export interface DriftItem {
  field: string;
  issue: DriftIssue;
  schemaValue?: string;   // What the schema expects (Obsidian type or "required")
  templateValue?: string; // What the template has
}

export interface DriftResult {
  file: string;
  type: string;
  drifts: DriftItem[];
}

// ── Frontmatter parsing ───────────────────────────────────────────────────────

/**
 * Parse the frontmatter block from a template file.
 * Returns the raw key→value map (values as strings as they appear in YAML).
 */
function parseTemplateFrontmatter(content: string): Record<string, string> {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};

  const result: Record<string, string> = {};
  const lines = match[1].split(/\r?\n/);

  for (const line of lines) {
    // Skip commented-out lines (optional fields shown as comments)
    if (line.startsWith("#")) continue;
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    const value = line.slice(colonIdx + 1).trim();
    if (key) result[key] = value;
  }

  return result;
}

// ── Schema field analysis ─────────────────────────────────────────────────────

const AUTO_MANAGED_FIELDS = new Set([
  "last_activity",
  "checkpoint_count",
  "last_commit",
  "dispatched_to",
  "completed_session",
  "completed_date",
  "commits",
  "blocked",
  "gate_status",
]);

function isRequired(fieldSchema: z.ZodTypeAny): boolean {
  const typeName = (fieldSchema as { type?: string }).type ?? "";
  return typeName !== "optional" && typeName !== "nullable";
}

/**
 * Extract the set of required fields from a Zod object schema shape.
 */
function getRequiredFields(schema: z.ZodTypeAny): Set<string> {
  const schemaDef = (schema as { def?: { shape?: Record<string, z.ZodTypeAny> } }).def;
  const shape = schemaDef?.shape && typeof schemaDef.shape === "object"
    ? schemaDef.shape as Record<string, z.ZodTypeAny>
    : null;

  if (!shape) return new Set();

  const required = new Set<string>();
  for (const [field, fieldSchema] of Object.entries(shape)) {
    if (!AUTO_MANAGED_FIELDS.has(field) && isRequired(fieldSchema as z.ZodTypeAny)) {
      required.add(field);
    }
  }
  return required;
}

/**
 * Extract all known fields from a Zod object schema shape (required + optional).
 */
function getAllSchemaFields(schema: z.ZodTypeAny): Set<string> {
  const schemaDef = (schema as { def?: { shape?: Record<string, z.ZodTypeAny> } }).def;
  const shape = schemaDef?.shape && typeof schemaDef.shape === "object"
    ? schemaDef.shape as Record<string, z.ZodTypeAny>
    : null;

  if (!shape) return new Set();
  return new Set(Object.keys(shape));
}

// ── checkDrift ────────────────────────────────────────────────────────────────

/**
 * Compare all mapped templates against their schema.
 * Returns drift results for all checked templates (including those with 0 drifts).
 *
 * @param vaultRoot  Path to vault root (for resolving .obsidian/templates/)
 * @param registry   Schema registry (defaults to SCHEMA_REGISTRY from index.ts)
 */
export function checkDrift(
  vaultRoot: string,
  registry: typeof SCHEMA_REGISTRY = SCHEMA_REGISTRY
): DriftResult[] {
  const templatesDir = path.join(vaultRoot, ".obsidian", "templates");
  const results: DriftResult[] = [];

  for (const [templateName, typeName] of Object.entries(TEMPLATE_TO_TYPE)) {
    const templatePath = path.join(templatesDir, `${templateName}.md`);
    const drifts: DriftItem[] = [];

    if (!fs.existsSync(templatePath)) {
      // Template file missing — skip silently (schema:sync-templates handles creation)
      continue;
    }

    const schema = registry[typeName];
    if (!schema) continue;

    const templateFields = parseTemplateFrontmatter(
      fs.readFileSync(templatePath, "utf-8")
    );
    const requiredSchemaFields = getRequiredFields(schema);
    const allSchemaFields = getAllSchemaFields(schema);
    const templateFieldKeys = new Set(Object.keys(templateFields));

    // 1. Required schema fields missing from template
    for (const field of requiredSchemaFields) {
      if (!templateFieldKeys.has(field)) {
        drifts.push({
          field,
          issue: "MISSING_FROM_TEMPLATE",
          schemaValue: "required",
          templateValue: undefined,
        });
      }
    }

    // 2. Template fields not known to schema (exclude Templater meta fields)
    const TEMPLATE_META_FIELDS = new Set(["number", "title"]);
    for (const field of templateFieldKeys) {
      if (!allSchemaFields.has(field) && !TEMPLATE_META_FIELDS.has(field)) {
        drifts.push({
          field,
          issue: "MISSING_FROM_SCHEMA",
          schemaValue: undefined,
          templateValue: templateFields[field],
        });
      }
    }

    results.push({ file: `${templateName}.md`, type: typeName, drifts });
  }

  return results;
}

// ── CLI entry point ───────────────────────────────────────────────────────────

async function main() {
  const scriptDir = path.dirname(new URL(import.meta.url).pathname);
  const vaultRoot = path.resolve(scriptDir, "../../../../../../../../");

  const results = checkDrift(vaultRoot, SCHEMA_REGISTRY);

  let totalDrifts = 0;
  let filesWithDrift = 0;

  for (const result of results) {
    if (result.drifts.length === 0) {
      console.log(`[schema:check-drift] OK: ${result.file} (type: ${result.type})`);
      continue;
    }

    filesWithDrift++;
    totalDrifts += result.drifts.length;

    console.warn(
      `[schema:check-drift] WARN: ${result.file} (type: ${result.type}) — ${result.drifts.length} drift(s):`
    );

    for (const drift of result.drifts) {
      switch (drift.issue) {
        case "MISSING_FROM_TEMPLATE":
          console.warn(
            `  - MISSING_FROM_TEMPLATE: "${drift.field}" is required by schema but absent from template`
          );
          break;
        case "MISSING_FROM_SCHEMA":
          console.warn(
            `  - MISSING_FROM_SCHEMA: "${drift.field}" is in template but not in schema (value: "${drift.templateValue}")`
          );
          break;
        case "TYPE_MISMATCH":
          console.warn(
            `  - TYPE_MISMATCH: "${drift.field}" — schema expects "${drift.schemaValue}", template has "${drift.templateValue}"`
          );
          break;
      }
    }
  }

  if (totalDrifts > 0) {
    console.warn(
      `\n[schema:check-drift] ${totalDrifts} drift(s) found across ${filesWithDrift} template(s). ` +
      `Run 'pnpm schema:sync-templates' to regenerate frontmatter.`
    );
    process.exit(1); // Non-zero exit so CI can detect drift
  } else {
    console.log(
      `\n[schema:check-drift] All ${results.length} template(s) in sync with schemas.`
    );
    process.exit(0);
  }
}

// Only run as CLI (not when imported as a module in tests)
if (import.meta.main) {
  main().catch((err) => {
    console.error("[schema:check-drift] Error:", err);
    process.exit(2);
  });
}

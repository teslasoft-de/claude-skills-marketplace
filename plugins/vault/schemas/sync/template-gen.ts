/**
 * schemas/sync/template-gen.ts — Generate template frontmatter from Zod schemas.
 *
 * Unidirectional generation: schema → .obsidian/templates/ frontmatter blocks.
 * Run via: pnpm schema:sync-templates
 *
 * Strategy:
 * - For each schema type that has a corresponding template file, regenerate ONLY
 *   the frontmatter block (between --- markers). Preserve the body (sections,
 *   Templater expressions, instructions) verbatim.
 * - Required fields are emitted with their canonical value or a placeholder.
 * - Optional fields are emitted as commented-out YAML lines.
 * - Templater expressions ({{date:...}}, {{title}}) are preserved in generated values.
 *
 * P56-W13
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { z } from "zod";
import { SCHEMA_REGISTRY } from "../index.js";

// ── Template → schema type mapping ───────────────────────────────────────────

/**
 * Maps template file names (without .md) to their canonical PARA type.
 * Only templates listed here are regenerated — others are left untouched.
 */
const TEMPLATE_TO_TYPE: Record<string, string> = {
  Goals: "goal",
  Projects: "project",
  Areas: "area",
  Resources: "resource",  // Historical: file is named Resources.md
  Collab: "collaboration",
  Science: "research",
  Skills: "skill",
  Policy: "policy",
  Archive: "archive",
  Prompt: "prompt",
};

// ── Default value extraction ──────────────────────────────────────────────────

/**
 * Get a human-readable placeholder value for a Zod schema field type.
 * For fields with defaults or enums, returns the first canonical value.
 */
function getDefaultValue(fieldSchema: z.ZodTypeAny, fieldName: string): string {
  const typeName = (fieldSchema as { type?: string }).type ?? "";
  const def = (fieldSchema as unknown as { def?: Record<string, unknown> }).def ?? {};

  // Unwrap optional/nullable
  if (typeName === "optional" || typeName === "nullable") {
    return getDefaultValue(def.innerType as z.ZodTypeAny, fieldName);
  }

  // Enum: use first entry as default
  if (typeName === "enum") {
    const entries = def.entries as Record<string, string> | undefined;
    return entries ? (Object.values(entries)[0] ?? "") : "";
  }

  // Literal: use the first value
  if (typeName === "literal") {
    const values = def.values as unknown[] | undefined;
    return values ? String(values[0]) : "";
  }

  // Date fields: use Templater date expression
  if (fieldName === "created" || fieldName === "session_date") {
    return "{{date:YYYY-MM-DD}}";
  }
  if (fieldName === "completed_date" || fieldName === "last_activity") {
    return "";
  }
  if (fieldName === "horizon") {
    return "{{date:YYYY-[Q]Q}}";
  }

  // String fields: empty placeholder
  if (typeName === "string") return "";

  // Number fields: 0
  if (typeName === "number") return "0";

  // Boolean: false
  if (typeName === "boolean") return "false";

  // Array: empty YAML list
  if (typeName === "array") return "[]";

  return "";
}

// ── Frontmatter generation ────────────────────────────────────────────────────

/**
 * Detect if a Zod field is required (not wrapped in ZodOptional/ZodNullable).
 */
function isRequired(fieldSchema: z.ZodTypeAny): boolean {
  const typeName = (fieldSchema as { type?: string }).type ?? "";
  return typeName !== "optional" && typeName !== "nullable";
}

/**
 * Fields that are auto-managed by CI-001 machinery — excluded from human templates.
 */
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

/**
 * Generate the frontmatter YAML block for a given schema.
 *
 * @param schema   Zod schema for this type
 * @param typeName PARA type name (e.g. "goal")
 * @returns        YAML frontmatter string (between --- delimiters, including them)
 */
export function generateTemplateFrontmatter(
  schema: z.ZodTypeAny,
  typeName: string
): string {
  const schemaDef = (schema as { def?: { shape?: Record<string, z.ZodTypeAny> } }).def;
  const shape = schemaDef?.shape && typeof schemaDef.shape === "object"
    ? schemaDef.shape as Record<string, z.ZodTypeAny>
    : null;

  if (!shape) {
    // Non-object schema — emit minimal frontmatter
    return `---\ntype: ${typeName}\n---\n`;
  }

  const lines: string[] = [];
  const commentedLines: string[] = [];

  for (const [field, fieldSchema] of Object.entries(shape)) {
    // Skip auto-managed fields
    if (AUTO_MANAGED_FIELDS.has(field)) continue;

    const required = isRequired(fieldSchema as z.ZodTypeAny);
    const value = getDefaultValue(fieldSchema as z.ZodTypeAny, field);

    if (required) {
      // Emit as normal YAML line
      if (field === "tags" || field === "policy_refs") {
        lines.push(`${field}: []`);
      } else if (field === "goal" || field === "key_results") {
        lines.push(`${field}: []`);
      } else {
        lines.push(`${field}: ${value}`);
      }
    } else {
      // Emit as commented-out optional line
      if (field === "tags" || field === "policy_refs") {
        commentedLines.push(`# ${field}: []`);
      } else if (field === "key_results") {
        commentedLines.push(`# ${field}: []`);
      } else {
        commentedLines.push(`# ${field}: ${value}`);
      }
    }
  }

  const allLines = [...lines, ...commentedLines];
  return `---\n${allLines.join("\n")}\n---\n`;
}

// ── Template body extraction ──────────────────────────────────────────────────

/**
 * Extract the body (everything after the frontmatter block) from a template file.
 * Returns the full content if no frontmatter block is found.
 */
function extractBody(content: string): string {
  const match = content.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?([\s\S]*)$/);
  if (match) return match[1];
  return content;
}

// ── CLI entry point ───────────────────────────────────────────────────────────

async function main() {
  const scriptDir = path.dirname(new URL(import.meta.url).pathname);
  const vaultRoot = path.resolve(scriptDir, "../../../../../../../../");
  const templatesDir = path.join(vaultRoot, ".obsidian", "templates");

  if (!fs.existsSync(templatesDir)) {
    console.error(`[schema:sync-templates] Templates directory not found: ${templatesDir}`);
    process.exit(1);
  }

  let updated = 0;
  let skipped = 0;

  for (const [templateName, typeName] of Object.entries(TEMPLATE_TO_TYPE)) {
    const templatePath = path.join(templatesDir, `${templateName}.md`);

    if (!fs.existsSync(templatePath)) {
      console.warn(`[schema:sync-templates] Template not found, skipping: ${templatePath}`);
      skipped++;
      continue;
    }

    const schema = SCHEMA_REGISTRY[typeName];
    if (!schema) {
      console.warn(`[schema:sync-templates] No schema for type "${typeName}", skipping ${templateName}.md`);
      skipped++;
      continue;
    }

    const existingContent = fs.readFileSync(templatePath, "utf-8");
    const body = extractBody(existingContent);
    const newFrontmatter = generateTemplateFrontmatter(schema, typeName);
    const newContent = newFrontmatter + body;

    if (newContent !== existingContent) {
      fs.writeFileSync(templatePath, newContent, "utf-8");
      console.log(`[schema:sync-templates] Updated: ${templateName}.md (type: ${typeName})`);
      updated++;
    } else {
      console.log(`[schema:sync-templates] No change: ${templateName}.md`);
    }
  }

  console.log(
    `[schema:sync-templates] Done. Updated: ${updated}, Skipped: ${skipped}`
  );
}

// Only run as CLI (not when imported as a module in tests)
if (import.meta.main) {
  main().catch((err) => {
    console.error("[schema:sync-templates] Error:", err);
    process.exit(1);
  });
}

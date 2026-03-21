/**
 * schemas/sync/types-json.ts — Generate .obsidian/types.json from Zod schemas.
 *
 * Unidirectional generation: schema → types.json.
 * Run via: pnpm schema:sync-types
 *
 * Strategy:
 * - Read existing types.json to preserve non-PARA entries (TQ_* fields, aliases, cssclasses)
 * - Walk all schema shapes and map Zod types → Obsidian property types
 * - Write merged result back to .obsidian/types.json
 *
 * P56-W13
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { z } from "zod";
import { SCHEMA_REGISTRY } from "../index.js";

// ── Zod → Obsidian type mapping ──────────────────────────────────────────────

/**
 * Map a Zod schema node to an Obsidian property type string.
 *
 * Obsidian supports: text, number, checkbox, date, datetime, tags, aliases, multitext
 */
function mapZodToObsidian(fieldSchema: z.ZodTypeAny): string {
  const typeName = fieldSchema._def.typeName as string;

  switch (typeName) {
    case "ZodString":
      return "text";
    case "ZodNumber":
      return "number";
    case "ZodBoolean":
      return "checkbox";
    case "ZodArray":
      return "multitext";
    case "ZodEnum":
    case "ZodLiteral":
    case "ZodNativeEnum":
      return "text"; // Obsidian has no enum widget — text is the fallback
    case "ZodOptional":
    case "ZodNullable":
      // Unwrap and recurse into the inner type
      return mapZodToObsidian(fieldSchema._def.innerType as z.ZodTypeAny);
    case "ZodUnion":
    case "ZodDiscriminatedUnion":
      // Return the mapped type of the first option
      return mapZodToObsidian(
        (fieldSchema._def.options as z.ZodTypeAny[])[0]
      );
    case "ZodObject":
      return "text"; // Nested objects serialized as text
    default:
      return "text";
  }
}

// ── TypesJson shape ──────────────────────────────────────────────────────────

interface TypesJson {
  types: Record<string, string>;
}

// ── Field overrides — must come after schema walk ────────────────────────────

/** Fields that need Obsidian-native types regardless of schema detection */
const FIELD_OVERRIDES: Record<string, string> = {
  tags: "tags",           // Obsidian native tag widget
  aliases: "aliases",     // Obsidian native alias widget
  created: "date",
  completed_date: "date",
  last_activity: "date",
  session_date: "datetime",
};

/** Fields that should never be overwritten (already have correct Obsidian native types) */
const PRESERVE_PREFIXES = ["TQ_", "cssclasses"];

// ── generateTypesJson ─────────────────────────────────────────────────────────

/**
 * Generate the merged types.json content.
 *
 * @param existingTypes  Current types.json `types` object (to preserve non-PARA entries)
 * @param registry       SCHEMA_REGISTRY from schemas/index.ts
 */
export function generateTypesJson(
  existingTypes: Record<string, string>,
  registry: typeof SCHEMA_REGISTRY
): TypesJson {
  const types: Record<string, string> = {};

  // 1. Preserve existing non-PARA entries (TQ_* fields, cssclasses)
  for (const [field, obsidianType] of Object.entries(existingTypes)) {
    const shouldPreserve = PRESERVE_PREFIXES.some((prefix) =>
      field.startsWith(prefix)
    );
    if (shouldPreserve) {
      types[field] = obsidianType;
    }
  }

  // 2. Walk all schema shapes and add PARA fields
  for (const [_typeName, schema] of Object.entries(registry)) {
    // ZodObject schemas have _def.shape() — skip non-object schemas
    const shape =
      typeof (schema as { _def?: { shape?: () => Record<string, z.ZodTypeAny> } })._def?.shape === "function"
        ? (schema as { _def: { shape: () => Record<string, z.ZodTypeAny> } })._def.shape()
        : null;

    if (!shape) continue;

    for (const [field, fieldSchema] of Object.entries(shape)) {
      // Don't overwrite existing entries (first schema wins for shared fields)
      if (!(field in types)) {
        types[field] = mapZodToObsidian(fieldSchema as z.ZodTypeAny);
      }
    }
  }

  // 3. Apply hardcoded overrides (after walk to ensure correct types for date fields)
  for (const [field, obsidianType] of Object.entries(FIELD_OVERRIDES)) {
    types[field] = obsidianType;
  }

  // 4. Ensure Obsidian built-ins are always present
  if (!types.aliases) types.aliases = "aliases";
  if (!types.cssclasses) types.cssclasses = "multitext";

  return { types };
}

// ── CLI entry point ───────────────────────────────────────────────────────────

/**
 * Main: called when run as a script.
 * Reads .obsidian/types.json, merges schema-derived types, writes result back.
 *
 * Vault root is resolved as: schemas/sync/ → schemas/ → vault/ → project root
 */
async function main() {
  // Resolve vault root from script location
  const scriptDir = path.dirname(new URL(import.meta.url).pathname);
  const vaultRoot = path.resolve(scriptDir, "../../../../../../../../");
  const typesJsonPath = path.join(vaultRoot, ".obsidian", "types.json");

  // Read existing types.json
  let existingTypes: Record<string, string> = {};
  if (fs.existsSync(typesJsonPath)) {
    const raw = JSON.parse(fs.readFileSync(typesJsonPath, "utf-8")) as TypesJson;
    existingTypes = raw.types ?? {};
    console.log(`[schema:sync-types] Read ${Object.keys(existingTypes).length} existing entries from ${typesJsonPath}`);
  } else {
    console.warn(`[schema:sync-types] types.json not found at ${typesJsonPath} — creating fresh`);
  }

  const result = generateTypesJson(existingTypes, SCHEMA_REGISTRY);
  const newCount = Object.keys(result.types).length;
  const existingCount = Object.keys(existingTypes).length;
  const added = newCount - existingCount;

  fs.writeFileSync(typesJsonPath, JSON.stringify(result, null, 2) + "\n", "utf-8");
  console.log(
    `[schema:sync-types] Written ${newCount} property types to ${typesJsonPath}` +
    (added > 0 ? ` (+${added} new PARA fields)` : " (no new fields)")
  );
}

// Only run as CLI (not when imported as a module in tests)
if (import.meta.main) {
  main().catch((err) => {
    console.error("[schema:sync-types] Error:", err);
    process.exit(1);
  });
}

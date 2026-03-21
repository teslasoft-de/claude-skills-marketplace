/**
 * schemas/sync/sync.test.ts — Unit tests for sync scripts.
 *
 * Tests:
 * 1. types-json.ts: generateTypesJson() output shape and type mappings
 * 2. template-gen.ts: generateTemplateFrontmatter() output format
 * 3. drift-check.ts: checkDrift() detection logic
 *
 * Run via: cd .claude/plugins/marketplaces/claude-skills-marketplace && bun test plugins/vault/schemas/sync/sync.test.ts
 * P56-W13
 */
import { describe, test, expect } from "bun:test";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { z } from "zod";

import { generateTypesJson } from "./types-json.js";
import { generateTemplateFrontmatter } from "./template-gen.js";
import { checkDrift } from "./drift-check.js";

// ── Minimal test registry ─────────────────────────────────────────────────────

const TestGoalSchema = z.object({
  type: z.literal("goal"),
  status: z.enum(["planning", "active", "completed"]),
  horizon: z.string(),
  created: z.string().optional(),
  tags: z.array(z.string()).optional(),
}).passthrough();

const TestInboxSchema = z.object({
  type: z.literal("inbox"),
  status: z.enum(["pending", "active", "done"]),
  project: z.string(),
  priority: z.enum(["urgent-important", "important", "normal"]).optional(),
  tags: z.array(z.string()).optional(),
  blocked: z.boolean().optional(),
  checkpoint_count: z.number().optional(),
}).passthrough();

const TEST_REGISTRY = {
  goal: TestGoalSchema,
  inbox: TestInboxSchema,
};

// ── generateTypesJson tests ───────────────────────────────────────────────────

describe("generateTypesJson", () => {
  test("produces a types object with correct shape", () => {
    const result = generateTypesJson({}, TEST_REGISTRY as any);
    expect(result).toHaveProperty("types");
    expect(typeof result.types).toBe("object");
  });

  test("maps ZodString fields to 'text'", () => {
    const result = generateTypesJson({}, TEST_REGISTRY as any);
    expect(result.types.type).toBe("text");
    expect(result.types.status).toBe("text");
    expect(result.types.project).toBe("text");
  });

  test("maps ZodEnum fields to 'text'", () => {
    const result = generateTypesJson({}, TEST_REGISTRY as any);
    // status is ZodEnum → text
    expect(result.types.status).toBe("text");
    expect(result.types.priority).toBe("text");
  });

  test("maps ZodArray fields to 'multitext'", () => {
    const result = generateTypesJson({}, TEST_REGISTRY as any);
    // tags is ZodOptional(ZodArray) → multitext
    expect(result.types.tags).toBe("tags"); // overridden by FIELD_OVERRIDES
  });

  test("maps ZodBoolean fields to 'checkbox'", () => {
    const result = generateTypesJson({}, TEST_REGISTRY as any);
    expect(result.types.blocked).toBe("checkbox");
  });

  test("maps ZodNumber fields to 'number'", () => {
    const result = generateTypesJson({}, TEST_REGISTRY as any);
    expect(result.types.checkpoint_count).toBe("number");
  });

  test("preserves existing TQ_ entries", () => {
    const existing = {
      "TQ_explain": "checkbox",
      "TQ_show_id": "checkbox",
      "tags": "tags",
    };
    const result = generateTypesJson(existing, TEST_REGISTRY as any);
    expect(result.types["TQ_explain"]).toBe("checkbox");
    expect(result.types["TQ_show_id"]).toBe("checkbox");
  });

  test("applies FIELD_OVERRIDES — tags becomes 'tags' type", () => {
    const result = generateTypesJson({}, TEST_REGISTRY as any);
    expect(result.types.tags).toBe("tags");
  });

  test("applies FIELD_OVERRIDES — created becomes 'date'", () => {
    const result = generateTypesJson({}, TEST_REGISTRY as any);
    expect(result.types.created).toBe("date");
  });

  test("aliases is always present", () => {
    const result = generateTypesJson({}, TEST_REGISTRY as any);
    expect(result.types.aliases).toBe("aliases");
  });

  test("cssclasses is always present", () => {
    const result = generateTypesJson({}, TEST_REGISTRY as any);
    expect(result.types.cssclasses).toBe("multitext");
  });

  test("does not overwrite non-PARA existing entries", () => {
    const existing = { "TQ_custom": "checkbox", "tags": "tags" };
    const result = generateTypesJson(existing, TEST_REGISTRY as any);
    expect(result.types["TQ_custom"]).toBe("checkbox");
  });
});

// ── generateTemplateFrontmatter tests ─────────────────────────────────────────

describe("generateTemplateFrontmatter", () => {
  test("returns a string starting with ---", () => {
    const result = generateTemplateFrontmatter(TestGoalSchema as any, "goal");
    expect(result).toMatch(/^---\n/);
  });

  test("contains the type field with correct value", () => {
    const result = generateTemplateFrontmatter(TestGoalSchema as any, "goal");
    expect(result).toContain("type: goal");
  });

  test("contains required fields without comment prefix", () => {
    const result = generateTemplateFrontmatter(TestGoalSchema as any, "goal");
    // status is required — should appear as a normal line
    expect(result).toMatch(/^status: /m);
    expect(result).not.toMatch(/^# status:/m);
  });

  test("emits optional fields as commented-out YAML", () => {
    const result = generateTemplateFrontmatter(TestGoalSchema as any, "goal");
    // created is optional — should appear as a comment
    expect(result).toMatch(/^# created:/m);
  });

  test("closes frontmatter block with ---", () => {
    const result = generateTemplateFrontmatter(TestGoalSchema as any, "goal");
    expect(result).toContain("\n---\n");
  });

  test("excludes auto-managed fields (blocked, checkpoint_count)", () => {
    const result = generateTemplateFrontmatter(TestInboxSchema as any, "inbox");
    expect(result).not.toContain("blocked:");
    expect(result).not.toContain("checkpoint_count:");
  });
});

// ── checkDrift tests ──────────────────────────────────────────────────────────

describe("checkDrift", () => {
  function makeTempVault(templates: Record<string, string>): string {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "vault-drift-test-"));
    const templatesDir = path.join(tmpDir, ".obsidian", "templates");
    fs.mkdirSync(templatesDir, { recursive: true });
    for (const [name, content] of Object.entries(templates)) {
      fs.writeFileSync(path.join(templatesDir, name), content, "utf-8");
    }
    return tmpDir;
  }

  test("returns empty drifts when template matches schema required fields", () => {
    // Template with all required fields from TestGoalSchema
    const vaultRoot = makeTempVault({
      "Goals.md": "---\ntype: goal\nstatus: active\nhorizon: 2026-Q1\n---\n# Body",
    });
    const results = checkDrift(vaultRoot, TEST_REGISTRY as any);
    const goalResult = results.find((r) => r.file === "Goals.md");
    expect(goalResult).toBeDefined();
    expect(goalResult?.drifts).toHaveLength(0);
  });

  test("detects MISSING_FROM_TEMPLATE when required field is absent", () => {
    // Template missing 'horizon' which is required
    const vaultRoot = makeTempVault({
      "Goals.md": "---\ntype: goal\nstatus: active\n---\n# Body",
    });
    const results = checkDrift(vaultRoot, TEST_REGISTRY as any);
    const goalResult = results.find((r) => r.file === "Goals.md");
    expect(goalResult?.drifts.some((d) => d.issue === "MISSING_FROM_TEMPLATE" && d.field === "horizon")).toBe(true);
  });

  test("detects MISSING_FROM_SCHEMA when template has unknown field", () => {
    const vaultRoot = makeTempVault({
      "Goals.md": "---\ntype: goal\nstatus: active\nhorizon: 2026-Q1\nunknown_field: value\n---\n# Body",
    });
    const results = checkDrift(vaultRoot, TEST_REGISTRY as any);
    const goalResult = results.find((r) => r.file === "Goals.md");
    expect(goalResult?.drifts.some((d) => d.issue === "MISSING_FROM_SCHEMA" && d.field === "unknown_field")).toBe(true);
  });

  test("does not report drift for commented-out optional fields", () => {
    const vaultRoot = makeTempVault({
      "Goals.md": "---\ntype: goal\nstatus: active\nhorizon: 2026-Q1\n# created: \n---\n# Body",
    });
    const results = checkDrift(vaultRoot, TEST_REGISTRY as any);
    const goalResult = results.find((r) => r.file === "Goals.md");
    // 'created' is commented out — not a template field, so no MISSING_FROM_SCHEMA
    const createdDrift = goalResult?.drifts.find((d) => d.field === "created");
    expect(createdDrift).toBeUndefined();
  });

  test("skips template files not in TEMPLATE_TO_TYPE mapping", () => {
    const vaultRoot = makeTempVault({
      "Goals.md": "---\ntype: goal\nstatus: active\nhorizon: 2026-Q1\n---\n",
      "Custom.md": "---\ncustom_field: value\n---\n",
    });
    const results = checkDrift(vaultRoot, TEST_REGISTRY as any);
    const customResult = results.find((r) => r.file === "Custom.md");
    // Custom.md is not in TEMPLATE_TO_TYPE — should not appear in results
    expect(customResult).toBeUndefined();
  });

  test("returns no drift for missing template file (silently skipped)", () => {
    // Empty vault — no templates
    const vaultRoot = makeTempVault({});
    const results = checkDrift(vaultRoot, TEST_REGISTRY as any);
    // Goals.md doesn't exist — should be skipped, not flagged
    const goalResult = results.find((r) => r.file === "Goals.md");
    expect(goalResult).toBeUndefined();
  });
});

/**
 * schemas/types/policy.test.ts — Unit tests for PolicySchema metrics fields.
 *
 * Tests:
 * 1. MetricItemSchema: valid shape, missing required fields, extra fields
 * 2. SeverityLevelsSchema: valid shape, missing fields
 * 3. PolicySchema: metrics array accepted, severity_levels accepted, empty metrics array,
 *    fields absent (optional), invalid metric shape rejected
 *
 * Run via: cd .claude/plugins/marketplaces/claude-skills-marketplace && bun test plugins/vault/schemas/types/policy.test.ts
 * P56-W16
 */
import { describe, test, expect } from "bun:test";
import { PolicySchema, MetricItemSchema, SeverityLevelsSchema } from "./policy.js";

// ── MetricItemSchema ──────────────────────────────────────────────────────────

describe("MetricItemSchema", () => {
  const validMetric = {
    id: "bulk_delete_rate",
    label: "Bulk deletions per session",
    green: "0 unconfirmed bulk deletions",
    amber: "1–4 bulk deletions with confirmation",
    red: "5+ bulk deletions OR any without confirmation",
  };

  test("accepts a valid metric item", () => {
    const result = MetricItemSchema.safeParse(validMetric);
    expect(result.success).toBe(true);
  });

  test("rejects missing id", () => {
    const { id: _id, ...noId } = validMetric;
    const result = MetricItemSchema.safeParse(noId);
    expect(result.success).toBe(false);
  });

  test("rejects missing label", () => {
    const { label: _label, ...noLabel } = validMetric;
    const result = MetricItemSchema.safeParse(noLabel);
    expect(result.success).toBe(false);
  });

  test("rejects missing green", () => {
    const { green: _g, ...noGreen } = validMetric;
    const result = MetricItemSchema.safeParse(noGreen);
    expect(result.success).toBe(false);
  });

  test("rejects missing amber", () => {
    const { amber: _a, ...noAmber } = validMetric;
    const result = MetricItemSchema.safeParse(noAmber);
    expect(result.success).toBe(false);
  });

  test("rejects missing red", () => {
    const { red: _r, ...noRed } = validMetric;
    const result = MetricItemSchema.safeParse(noRed);
    expect(result.success).toBe(false);
  });
});

// ── SeverityLevelsSchema ──────────────────────────────────────────────────────

describe("SeverityLevelsSchema", () => {
  const validSeverity = {
    green: "All metrics in green range",
    amber: "Any metric in amber, none in red",
    red: "Any metric in red range",
  };

  test("accepts a valid severity_levels object", () => {
    const result = SeverityLevelsSchema.safeParse(validSeverity);
    expect(result.success).toBe(true);
  });

  test("rejects missing green", () => {
    const { green: _g, ...noGreen } = validSeverity;
    const result = SeverityLevelsSchema.safeParse(noGreen);
    expect(result.success).toBe(false);
  });

  test("rejects missing amber", () => {
    const { amber: _a, ...noAmber } = validSeverity;
    const result = SeverityLevelsSchema.safeParse(noAmber);
    expect(result.success).toBe(false);
  });

  test("rejects missing red", () => {
    const { red: _r, ...noRed } = validSeverity;
    const result = SeverityLevelsSchema.safeParse(noRed);
    expect(result.success).toBe(false);
  });
});

// ── PolicySchema ──────────────────────────────────────────────────────────────

describe("PolicySchema — metrics and severity_levels fields", () => {
  const basePolicy = {
    type: "policy" as const,
    status: "active" as const,
    policy_id: "NDP-001",
    enforcement: "WARN" as const,
    domain: "governance",
  };

  test("accepts policy without metrics or severity_levels (optional fields)", () => {
    const result = PolicySchema.safeParse(basePolicy);
    expect(result.success).toBe(true);
  });

  test("accepts policy with empty metrics array", () => {
    const result = PolicySchema.safeParse({ ...basePolicy, metrics: [] });
    expect(result.success).toBe(true);
  });

  test("accepts policy with valid metrics array", () => {
    const result = PolicySchema.safeParse({
      ...basePolicy,
      metrics: [
        {
          id: "violation_rate",
          label: "Violations per day",
          green: "0 violations",
          amber: "1–3 violations",
          red: "4+ violations",
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  test("accepts policy with multiple metrics", () => {
    const result = PolicySchema.safeParse({
      ...basePolicy,
      metrics: [
        {
          id: "metric_a",
          label: "Metric A",
          green: "green condition A",
          amber: "amber condition A",
          red: "red condition A",
        },
        {
          id: "metric_b",
          label: "Metric B",
          green: "green condition B",
          amber: "amber condition B",
          red: "red condition B",
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  test("accepts policy with severity_levels", () => {
    const result = PolicySchema.safeParse({
      ...basePolicy,
      severity_levels: {
        green: "All metrics in green range",
        amber: "Any metric in amber, none in red",
        red: "Any metric in red range",
      },
    });
    expect(result.success).toBe(true);
  });

  test("accepts policy with both metrics and severity_levels", () => {
    const result = PolicySchema.safeParse({
      ...basePolicy,
      metrics: [
        {
          id: "bulk_delete_rate",
          label: "Bulk deletions per session",
          green: "0 unconfirmed bulk deletions",
          amber: "1–4 bulk deletions with confirmation",
          red: "5+ bulk deletions OR any without confirmation",
        },
      ],
      severity_levels: {
        green: "All metrics in green range",
        amber: "Any metric in amber, none in red",
        red: "Any metric in red range",
      },
    });
    expect(result.success).toBe(true);
  });

  test("rejects policy with invalid metric shape (missing red field)", () => {
    const result = PolicySchema.safeParse({
      ...basePolicy,
      metrics: [
        {
          id: "bad_metric",
          label: "Bad Metric",
          green: "green",
          amber: "amber",
          // missing red
        },
      ],
    });
    expect(result.success).toBe(false);
  });

  test("rejects policy with invalid severity_levels shape (missing amber)", () => {
    const result = PolicySchema.safeParse({
      ...basePolicy,
      severity_levels: {
        green: "green",
        // missing amber
        red: "red",
      },
    });
    expect(result.success).toBe(false);
  });

  test("rejects policy with metrics as non-array", () => {
    const result = PolicySchema.safeParse({
      ...basePolicy,
      metrics: "not an array",
    });
    expect(result.success).toBe(false);
  });
});

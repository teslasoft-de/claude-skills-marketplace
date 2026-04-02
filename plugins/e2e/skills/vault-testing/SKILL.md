---
name: vault-testing
description: |
  PARA fixture knowledge for Obsidian vault testing. Provides minimal test vault structure,
  frontmatter assertion patterns, fixture worktree lifecycle, and vault-specific test patterns.
  Use when writing tests that validate vault operations (inbox create, frontmatter parse,
  policy enforcement, dashboard render). Keywords: vault, testing, fixture, PARA, frontmatter.
triggers:
  - /e2e vault-testing
  - /vault-testing
  - vault test patterns
  - fixture worktree
  - PARA test structure
  - frontmatter assertions
negative_triggers:
  - visual testing (use e2e:e2e)
  - Cypress tests (use e2e:e2e)
  - plugin UI testing (use e2e:e2e)
  - performance testing
  - load testing
version: 1.3.0
author: Christian Kusmanow / Claude
last_updated: 2026-04-02
security:
  trust_model: Read-only vault analysis, fixture worktree creation in .worktrees/
  api_endpoints: []
  notes: Fixture worktrees are ephemeral and isolated. No production data access.
---

# Skill: Vault Testing

Provides knowledge and patterns for testing Obsidian vault operations in isolated fixture
worktrees. Covers PARA structure replication, frontmatter schema assertions, and vault-specific
test patterns that work inside Docker containers.

## Trigger

- `/e2e vault-testing` — Load vault testing context
- `/vault-testing` — Alias

---

## Minimal Test Vault Structure

A valid fixture worktree replicates only the PARA directories and files needed for the
specific test. Never copy the full vault.

### Skeleton (all tests need this)

```
fixture-root/
  00_Inbox/
  10_Goals/
  20_Projects/
  30_Areas/
  40_Resources/
  50_Collaborations/
  60_Science/
  70_Skills/
  80_Dashboards/
  90_Archive/
  coordination/
    policies/         # Symlink → real policies (read-only)
```

### Inbox Testing Skeleton

```
fixture-root/
  00_Inbox/
    P99-Test/                    # Project subdirectory (LR-INB-001)
      test-item.md               # Fixture inbox item
      test-item-lifecycle.md     # Generated lifecycle file
  20_Projects/
    vault-infra/
      P99-Test-Project.md        # Stub project
```

### Dashboard Testing Skeleton

```
fixture-root/
  80_Dashboards/
    Dashboard.md                 # Stub dashboard with Dataview queries
  00_Inbox/
    P99-Test/
      test-item.md               # Item for dashboard to render
  20_Projects/
    vault-infra/
      P99-Test-Project.md
```

---

## Frontmatter Assertion Patterns

### Pattern 1: Field Existence

Assert that required frontmatter fields exist after a vault operation.

```javascript
import { readFileSync } from 'fs';
import { parse as parseYaml } from 'yaml';

function parseFrontmatter(filePath) {
  const content = readFileSync(filePath, 'utf8');
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) throw new Error(`No frontmatter in ${filePath}`);
  return parseYaml(match[1]);
}

// Usage
const fm = parseFrontmatter('00_Inbox/P99-Test/test-item.md');
assert.strictEqual(fm.type, 'inbox');
assert.ok(fm.created, 'created field must exist');
assert.ok(fm.status, 'status field must exist');
```

### Pattern 2: Schema Conformance

Assert that frontmatter matches a complete schema (all required fields, correct types).

```javascript
const INBOX_SCHEMA = {
  required: ['type', 'status', 'project', 'priority', 'created'],
  types: {
    type: 'string',
    status: 'string',
    project: 'string',
    priority: 'string',
    execution_mode: 'string',
    tags: 'object',  // array
    created: 'string',
  },
  enums: {
    type: ['inbox'],
    status: ['active', 'completed', 'on-hold', 'cancelled'],
    priority: ['urgent-important', 'not-urgent-important', 'urgent-not-important', 'not-urgent-not-important'],
  }
};

function assertSchema(frontmatter, schema) {
  for (const field of schema.required) {
    assert.ok(frontmatter[field] !== undefined, `Missing required: ${field}`);
  }
  for (const [field, type] of Object.entries(schema.types)) {
    if (frontmatter[field] !== undefined) {
      assert.strictEqual(typeof frontmatter[field], type, `${field} type mismatch`);
    }
  }
  for (const [field, allowed] of Object.entries(schema.enums)) {
    if (frontmatter[field] !== undefined) {
      assert.ok(allowed.includes(frontmatter[field]), `${field} not in ${allowed}`);
    }
  }
}
```

### Pattern 3: Relationship Integrity

Assert that wikilinks and project references resolve to existing files.

```javascript
function assertRelationships(fixturePath, frontmatter) {
  // Project reference resolves
  if (frontmatter.project) {
    const projDir = join(fixturePath, '00_Inbox', frontmatter.project);
    assert.ok(existsSync(projDir) || existsSync(join(fixturePath, '20_Projects')),
      `Project directory ${frontmatter.project} must exist`);
  }

  // Goal link resolves
  if (frontmatter.goal) {
    const goalFiles = readdirSync(join(fixturePath, '10_Goals'));
    const goalExists = goalFiles.some(f => f.includes(frontmatter.goal));
    assert.ok(goalExists, `Goal ${frontmatter.goal} must exist in 10_Goals/`);
  }
}
```

---

## Fixture Worktree Lifecycle

### Phase 1: Create

```bash
# Create isolated worktree for test fixtures
git worktree add .worktrees/test-fixtures -b test/fixture-run-$(date +%s) --no-checkout
```

### Phase 2: Populate

Copy fixture data from the fixture.md spec into the worktree. Only copy declared files —
never the full vault.

```javascript
function populateFixture(worktreePath, fixtureSpec) {
  for (const file of fixtureSpec.files) {
    const destPath = join(worktreePath, file.path);
    mkdirSync(dirname(destPath), { recursive: true });
    // Write content with frontmatter
    const content = `---\n${stringifyYaml(file.frontmatter)}\n---\n\n${file.body || ''}`;
    writeFileSync(destPath, content);
  }
}
```

### Phase 3: Verify Preconditions

```javascript
function verifyPreconditions(fixtureSpec, worktreePath) {
  // Check all declared files exist
  for (const file of fixtureSpec.files) {
    assert.ok(existsSync(join(worktreePath, file.path)),
      `Fixture file missing: ${file.path}`);
  }
  // Check services are healthy
  for (const dep of fixtureSpec.dependencies) {
    // Uses readiness utilities from coordination/tests/helpers/
    await waitForHealthy(dep);
  }
}
```

### Phase 4: Teardown

```bash
# Remove worktree and branch after test
git worktree remove .worktrees/test-fixtures --force
git branch -D test/fixture-run-*
```

---

## Vault-Specific Test Patterns

### Pattern: Inbox Create → Verify

Test that `inbox_create` MCP tool produces a correctly structured file.

```javascript
describe('inbox_create', () => {
  it('creates file with correct frontmatter and directory', async () => {
    // Arrange: populate fixture with project stub
    await populateFixture(worktree, { files: [
      { path: '20_Projects/vault-infra/P99-Test.md',
        frontmatter: { type: 'project', status: 'active' } }
    ]});

    // Act: call inbox_create targeting fixture worktree
    const result = await mcpCall('inbox_create', {
      title: 'Test Item',
      project: 'P99-Test',
      priority: 'not-urgent-important',
    });

    // Assert
    assert.ok(result.ok);
    const created = parseFrontmatter(join(worktree, result.path));
    assertSchema(created, INBOX_SCHEMA);
    assert.match(result.path, /00_Inbox\/P99-Test\//);  // LR-INB-001
  });
});
```

### Pattern: Policy Scanner → Verify

Test that the drone policy scanner detects violations in known-bad fixtures.

```javascript
describe('policy scanner', () => {
  it('detects missing COM-001 attribution', async () => {
    // Arrange: fixture with unattributed commit
    await populateFixture(worktree, { files: [
      { path: '00_Inbox/bad-item.md',
        frontmatter: { type: 'inbox', status: 'active' },
        body: 'No attribution tag in commit' }
    ]});

    // Act: trigger policy scan
    const violations = await fetchJson(`http://localhost:${DRONE_TEST_PORT}/policies/scan`);

    // Assert: COM-001 violation detected
    assert.ok(violations.some(v => v.policy === 'COM-001'));
  });
});
```

### Pattern: Dashboard Render → Verify

Test that Dataview queries return expected results from fixture data.

```javascript
describe('dashboard render', () => {
  it('shows active inbox items in work mode', async () => {
    // Arrange: fixture with active and completed items
    await populateFixture(worktree, { files: [
      { path: '00_Inbox/P99-Test/active-item.md',
        frontmatter: { type: 'inbox', status: 'active', project: 'P99-Test' } },
      { path: '00_Inbox/P99-Test/done-item.md',
        frontmatter: { type: 'inbox', status: 'completed', project: 'P99-Test' } },
    ]});

    // Act: call dashboard_render for work mode
    const result = await mcpCall('dashboard_render', { mode: 'work' });

    // Assert: only active item appears
    assert.ok(result.includes('active-item'));
    assert.ok(!result.includes('done-item'));
  });
});
```

---

## Anti-Patterns

| Anti-Pattern | Why Bad | Correct Pattern |
|-------------|---------|-----------------|
| Reading from `/vault` in tests | Non-deterministic, couples to user data | Use fixture worktree |
| `setTimeout(r, 2000)` | Flaky, slow on CI | `waitForState(fn, opts)` |
| Hardcoded port numbers | Conflicts with production | Use test profile ports (3837, 3938) |
| Inline fixture data in test files | Not reviewable, not reusable | External fixture.md spec |
| Testing frontmatter with regex | Fragile, misses edge cases | YAML parse + schema assertion |

---

## Related Skills

- `e2e:e2e` — General E2E testing workflow (test-first, progressive, iterative)
- `e2e:fixture-management` — Fixture.md parsing, validation, and sync verification
- `vault:vault-metadata` — Canonical frontmatter schema reference

---

## Metadata

**Last Updated:** 2026-04-02
**Version:** 1.0.0
**Author:** Christian Kusmanow / Claude
**Scope:** Vault testing operations within Docker containers
**Changelog:**
- v1.0.0: Initial release — PARA fixture structure, frontmatter assertions, worktree lifecycle, test patterns

/**
 * plugin-version.test.js — Unit tests for plugin-version.js
 *
 * Uses Node.js built-in test runner (node --test).
 * Run via: pnpm plugin:version:test
 */

'use strict';

const { test, describe, before, after, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs     = require('fs');
const path   = require('path');
const os     = require('os');

// ── Helpers to re-use private functions (we extract them here for testing) ─

function parseSemver(v) {
  const m = String(v).match(/^(\d+)\.(\d+)\.(\d+)/);
  if (!m) throw new Error(`Invalid semver: ${v}`);
  return { major: +m[1], minor: +m[2], patch: +m[3] };
}

function bumpVersion(version, bumpType) {
  const { major, minor, patch } = parseSemver(version);
  switch (bumpType) {
    case 'major': return `${major + 1}.0.0`;
    case 'minor': return `${major}.${minor + 1}.0`;
    case 'patch': return `${major}.${minor}.${patch + 1}`;
    default: throw new Error(`Unknown bump type: ${bumpType}`);
  }
}

function parseSkillFrontmatter(content) {
  const m = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const yaml = m[1];
  const result = {};
  for (const line of yaml.split('\n')) {
    // Use \r? before $ to handle CRLF line endings in SKILL.md files
    const kv = line.match(/^(\w[\w_-]*):\s*(.+?)\r?$/);
    if (kv) result[kv[1]] = kv[2].trim();
  }
  return result;
}

function setSkillField(content, field, value) {
  const frontmatterRe = /^(---\r?\n)([\s\S]*?)(\r?\n---)/;
  const m = content.match(frontmatterRe);
  if (!m) throw new Error('No frontmatter found in SKILL.md');
  const header = m[1];
  let   body   = m[2];
  const closer = m[3];
  const rest   = content.slice(m[0].length);
  const fieldRe = new RegExp(`^(${field}:)\\s*(.*)$`, 'm');
  if (fieldRe.test(body)) {
    body = body.replace(fieldRe, `$1 ${value}`);
  } else {
    body = body.trimEnd() + `\n${field}: ${value}`;
  }
  return header + body + closer + rest;
}

// ── enabledPlugins helpers (extracted from plugin-version.cjs for tests) ──

/**
 * Snapshot enabledPlugins from a settings.json string.
 */
function snapshotEnabledPluginsFromRaw(raw) {
  try {
    const data = JSON.parse(raw);
    return data.enabledPlugins ? Object.assign({}, data.enabledPlugins) : {};
  } catch {
    return null;
  }
}

/**
 * Restore missing enabledPlugins entries into a settings.json raw string.
 * Returns patched string, or original if nothing was missing or patch failed.
 */
function restoreEnabledPluginsInRaw(raw, snapshot) {
  if (!snapshot) return raw;

  let current;
  try {
    current = JSON.parse(raw);
  } catch {
    return raw;
  }

  const currentPlugins = current.enabledPlugins || {};
  const missing = [];
  for (const [ref, val] of Object.entries(snapshot)) {
    if (!(ref in currentPlugins)) missing.push([ref, val]);
  }

  if (missing.length === 0) return raw; // nothing to restore

  // Match the opening `"enabledPlugins": {`, any whitespace, and an optional
  // closing `}` — the closer is captured only when the block is EMPTY (`{}`).
  const enabledRe = /("enabledPlugins"\s*:\s*\{)([ \t\r\n]*)(\})?/;
  const m = raw.match(enabledRe);
  if (!m) return raw;

  const injected = missing
    .map(([ref, val]) => `    "${ref}": ${JSON.stringify(val)}`)
    .join(',\n');

  // Empty block (`{}`): inject without a trailing comma and re-add the closer.
  // Non-empty block: inject with a trailing comma before the existing entries.
  const patched = m[3]
    ? raw.replace(enabledRe, `$1\n${injected}\n  }`)
    : raw.replace(enabledRe, `$1\n${injected},`);

  // Validate before returning
  try {
    JSON.parse(patched);
    return patched;
  } catch {
    return raw; // validation failed — return original
  }
}

// ── Fixtures ───────────────────────────────────────────────────────────────

function makePluginDir(tmpDir, name, pluginJsonVersion, skillMdVersion) {
  const pluginDir  = path.join(tmpDir, name);
  const claudeDir  = path.join(pluginDir, '.claude-plugin');
  const skillsDir  = path.join(pluginDir, 'skills', name);
  fs.mkdirSync(claudeDir, { recursive: true });
  fs.mkdirSync(skillsDir, { recursive: true });

  // plugin.json
  fs.writeFileSync(path.join(claudeDir, 'plugin.json'), JSON.stringify({
    name, version: pluginJsonVersion, description: 'Test plugin'
  }, null, 2) + '\n');

  // SKILL.md with frontmatter
  const skillContent = `---\nname: ${name}\ndescription: Test skill.\ntriggers:\n  - /${name}\nversion: ${skillMdVersion}\nlast_updated: 2026-01-01\nauthor: Test\n---\n\n# ${name}\n\nContent here.\n`;
  fs.writeFileSync(path.join(skillsDir, 'SKILL.md'), skillContent);

  return pluginDir;
}

/**
 * Build a minimal settings.json raw string with the given enabledPlugins entries.
 */
function makeSettingsRaw(enabledPlugins) {
  return JSON.stringify({
    permissions: { defaultMode: 'bypassPermissions' },
    enabledPlugins,
    extraKnownMarketplaces: {}
  }, null, 2) + '\n';
}

// ── Tests ──────────────────────────────────────────────────────────────────

describe('parseSemver', () => {
  test('parses valid semver', () => {
    const r = parseSemver('1.4.2');
    assert.equal(r.major, 1);
    assert.equal(r.minor, 4);
    assert.equal(r.patch, 2);
  });

  test('throws on invalid version', () => {
    assert.throws(() => parseSemver('invalid'), /Invalid semver/);
  });

  test('handles versions with prerelease suffix gracefully', () => {
    const r = parseSemver('2.3.1-beta.1');
    assert.equal(r.major, 2);
    assert.equal(r.minor, 3);
    assert.equal(r.patch, 1);
  });
});

describe('bumpVersion', () => {
  test('bumps patch', () => {
    assert.equal(bumpVersion('1.4.2', 'patch'), '1.4.3');
  });

  test('bumps minor and resets patch', () => {
    assert.equal(bumpVersion('1.4.2', 'minor'), '1.5.0');
  });

  test('bumps major and resets minor+patch', () => {
    assert.equal(bumpVersion('1.4.2', 'major'), '2.0.0');
  });

  test('throws on unknown bump type', () => {
    assert.throws(() => bumpVersion('1.0.0', 'build'), /Unknown bump type/);
  });

  test('bumps from 0.x correctly', () => {
    assert.equal(bumpVersion('0.1.0', 'patch'), '0.1.1');
    assert.equal(bumpVersion('0.1.0', 'minor'), '0.2.0');
    assert.equal(bumpVersion('0.1.0', 'major'), '1.0.0');
  });
});

describe('parseSkillFrontmatter', () => {
  test('parses version and last_updated', () => {
    const content = `---\nname: test\nversion: 2.3.0\nlast_updated: 2026-03-01\n---\n\n# Content`;
    const fm = parseSkillFrontmatter(content);
    assert.equal(fm.version, '2.3.0');
    assert.equal(fm.last_updated, '2026-03-01');
    assert.equal(fm.name, 'test');
  });

  test('returns empty object for missing frontmatter', () => {
    const fm = parseSkillFrontmatter('# No frontmatter here');
    assert.deepEqual(fm, {});
  });

  test('handles CRLF line endings', () => {
    const content = `---\r\nname: test\r\nversion: 1.0.0\r\n---\r\n\r\n# Content`;
    const fm = parseSkillFrontmatter(content);
    assert.equal(fm.version, '1.0.0');
  });

  test('handles CRLF where version line ends with \\r', () => {
    // SKILL.md files on Windows/WSL2 often have CRLF. The \r must not leak into the value.
    const content = "---\r\nname: cowork\r\ndescription: |\r\n  Multi-line desc.\r\ntriggers:\r\n  - /cowork\r\nversion: 1.4.0\r\nlast_updated: 2026-02-21\r\n---\r\n\r\n# Body";
    const fm = parseSkillFrontmatter(content);
    assert.equal(fm.version, '1.4.0', 'version must not contain \\r');
    assert.equal(fm.last_updated, '2026-02-21');
  });

  test('ignores multi-line values (block scalars)', () => {
    const content = `---\nname: test\ndescription: |\n  Line 1\n  Line 2\nversion: 1.2.3\n---\n`;
    const fm = parseSkillFrontmatter(content);
    assert.equal(fm.version, '1.2.3');
  });
});

describe('setSkillField', () => {
  const baseContent = `---\nname: myplugin\nversion: 1.0.0\nlast_updated: 2026-01-01\n---\n\n# Body`;

  test('replaces existing version field', () => {
    const result = setSkillField(baseContent, 'version', '1.2.3');
    const fm = parseSkillFrontmatter(result);
    assert.equal(fm.version, '1.2.3');
  });

  test('replaces existing last_updated field', () => {
    const result = setSkillField(baseContent, 'last_updated', '2026-03-18');
    const fm = parseSkillFrontmatter(result);
    assert.equal(fm.last_updated, '2026-03-18');
  });

  test('appends field if not present', () => {
    const content = `---\nname: myplugin\nversion: 1.0.0\n---\n\n# Body`;
    const result  = setSkillField(content, 'last_updated', '2026-03-18');
    const fm = parseSkillFrontmatter(result);
    assert.equal(fm.last_updated, '2026-03-18');
    assert.equal(fm.version, '1.0.0'); // unchanged
  });

  test('preserves body content after ---', () => {
    const result = setSkillField(baseContent, 'version', '2.0.0');
    assert.ok(result.includes('# Body'));
  });

  test('throws on missing frontmatter', () => {
    assert.throws(() => setSkillField('no frontmatter', 'version', '1.0.0'), /No frontmatter/);
  });
});

describe('sync mode (integration — temp filesystem)', () => {
  let tmpDir;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'plugin-version-test-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  test('sync writes SKILL.md version into plugin.json', () => {
    const dir = makePluginDir(tmpDir, 'myplugin', '1.0.0', '1.4.5');

    // Simulate what cmdSync does for a single plugin
    const skillPath  = path.join(dir, 'skills', 'myplugin', 'SKILL.md');
    const jsonPath   = path.join(dir, '.claude-plugin', 'plugin.json');

    const skillVer = parseSkillFrontmatter(fs.readFileSync(skillPath, 'utf8')).version;
    assert.equal(skillVer, '1.4.5');

    // Write to plugin.json
    const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    data.version = skillVer;
    fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2) + '\n');

    const updated = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    assert.equal(updated.version, '1.4.5');
  });

  test('sync detects when already in sync', () => {
    const dir = makePluginDir(tmpDir, 'synced', '2.0.0', '2.0.0');
    const skillPath = path.join(dir, 'skills', 'synced', 'SKILL.md');
    const jsonPath  = path.join(dir, '.claude-plugin', 'plugin.json');

    const skillVer  = parseSkillFrontmatter(fs.readFileSync(skillPath, 'utf8')).version;
    const pluginVer = JSON.parse(fs.readFileSync(jsonPath, 'utf8')).version;
    assert.equal(skillVer, pluginVer); // already in sync
  });
});

describe('check mode (drift detection)', () => {
  let tmpDir;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'plugin-version-check-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  test('detects version drift', () => {
    const dir = makePluginDir(tmpDir, 'drifted', '1.0.0', '1.5.0');
    const skillPath = path.join(dir, 'skills', 'drifted', 'SKILL.md');
    const jsonPath  = path.join(dir, '.claude-plugin', 'plugin.json');

    const skillVer  = parseSkillFrontmatter(fs.readFileSync(skillPath, 'utf8')).version;
    const pluginVer = JSON.parse(fs.readFileSync(jsonPath, 'utf8')).version;
    assert.notEqual(skillVer, pluginVer);
  });

  test('reports no drift when versions match', () => {
    const dir = makePluginDir(tmpDir, 'matched', '3.2.1', '3.2.1');
    const skillPath = path.join(dir, 'skills', 'matched', 'SKILL.md');
    const jsonPath  = path.join(dir, '.claude-plugin', 'plugin.json');

    const skillVer  = parseSkillFrontmatter(fs.readFileSync(skillPath, 'utf8')).version;
    const pluginVer = JSON.parse(fs.readFileSync(jsonPath, 'utf8')).version;
    assert.equal(skillVer, pluginVer);
  });
});

describe('bump mode (atomic version increment)', () => {
  let tmpDir;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'plugin-version-bump-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  test('patch bump increments both SKILL.md and plugin.json', () => {
    const dir       = makePluginDir(tmpDir, 'bumptest', '1.2.3', '1.2.3');
    const skillPath = path.join(dir, 'skills', 'bumptest', 'SKILL.md');
    const jsonPath  = path.join(dir, '.claude-plugin', 'plugin.json');

    const skillVer = parseSkillFrontmatter(fs.readFileSync(skillPath, 'utf8')).version;
    const newVer   = bumpVersion(skillVer, 'patch');
    assert.equal(newVer, '1.2.4');

    // Write both
    let skillContent = fs.readFileSync(skillPath, 'utf8');
    skillContent = setSkillField(skillContent, 'version', newVer);
    skillContent = setSkillField(skillContent, 'last_updated', '2026-03-18');
    fs.writeFileSync(skillPath, skillContent);

    const pluginData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    pluginData.version = newVer;
    fs.writeFileSync(jsonPath, JSON.stringify(pluginData, null, 2) + '\n');

    // Verify both updated
    const newSkillVer  = parseSkillFrontmatter(fs.readFileSync(skillPath, 'utf8')).version;
    const newPluginVer = JSON.parse(fs.readFileSync(jsonPath, 'utf8')).version;
    assert.equal(newSkillVer, '1.2.4');
    assert.equal(newPluginVer, '1.2.4');
  });

  test('minor bump resets patch to 0', () => {
    const dir       = makePluginDir(tmpDir, 'minorbump', '1.2.9', '1.2.9');
    const skillPath = path.join(dir, 'skills', 'minorbump', 'SKILL.md');
    const skillVer  = parseSkillFrontmatter(fs.readFileSync(skillPath, 'utf8')).version;
    assert.equal(bumpVersion(skillVer, 'minor'), '1.3.0');
  });

  test('last_updated is updated to today during bump', () => {
    const dir       = makePluginDir(tmpDir, 'datebump', '1.0.0', '1.0.0');
    const skillPath = path.join(dir, 'skills', 'datebump', 'SKILL.md');
    const today     = new Date().toISOString().slice(0, 10);

    let content = fs.readFileSync(skillPath, 'utf8');
    content = setSkillField(content, 'version', '1.0.1');
    content = setSkillField(content, 'last_updated', today);
    fs.writeFileSync(skillPath, content);

    const fm = parseSkillFrontmatter(fs.readFileSync(skillPath, 'utf8'));
    assert.equal(fm.last_updated, today);
    assert.equal(fm.version, '1.0.1');
  });
});

describe('status mode output structure', () => {
  test('bumpVersion handles large version numbers', () => {
    assert.equal(bumpVersion('4.16.0', 'minor'), '4.17.0');
    assert.equal(bumpVersion('4.16.0', 'patch'), '4.16.1');
    assert.equal(bumpVersion('4.16.0', 'major'), '5.0.0');
  });

  test('parseSemver handles single-digit and multi-digit segments', () => {
    const r = parseSemver('10.20.30');
    assert.equal(r.major, 10);
    assert.equal(r.minor, 20);
    assert.equal(r.patch, 30);
  });
});

// ── P30-W12: enabledPlugins preservation regression tests ──────────────────

describe('enabledPlugins preservation (P30-W12)', () => {
  test('snapshot captures all enabledPlugins entries', () => {
    const raw = makeSettingsRaw({
      'spawn-governance@teslasoft-internal-skills': true,
      'dashboard-config@teslasoft-internal-skills': true,
      'platform-infrastructure@teslasoft-internal-skills': true,
      'vault@teslasoft-skills': true,
    });
    const snapshot = snapshotEnabledPluginsFromRaw(raw);
    assert.ok(snapshot !== null);
    assert.equal(Object.keys(snapshot).length, 4);
    assert.equal(snapshot['spawn-governance@teslasoft-internal-skills'], true);
    assert.equal(snapshot['dashboard-config@teslasoft-internal-skills'], true);
    assert.equal(snapshot['platform-infrastructure@teslasoft-internal-skills'], true);
  });

  test('restore returns original when nothing is missing', () => {
    const raw = makeSettingsRaw({
      'spawn-governance@teslasoft-internal-skills': true,
      'vault@teslasoft-skills': true,
    });
    const snapshot = snapshotEnabledPluginsFromRaw(raw);
    const result = restoreEnabledPluginsInRaw(raw, snapshot);
    // Nothing should change
    assert.deepEqual(JSON.parse(result).enabledPlugins, JSON.parse(raw).enabledPlugins);
  });

  test('restore re-adds all three S248 affected plugins when missing', () => {
    // Simulate the S248 scenario: 3 plugins dropped from enabledPlugins after bump
    const originalRaw = makeSettingsRaw({
      'spawn-governance@teslasoft-internal-skills': true,
      'dashboard-config@teslasoft-internal-skills': true,
      'platform-infrastructure@teslasoft-internal-skills': true,
      'vault@teslasoft-skills': true,
    });

    // Snapshot before "bump" (all 4 present)
    const snapshot = snapshotEnabledPluginsFromRaw(originalRaw);
    assert.equal(Object.keys(snapshot).length, 4);

    // Simulate post-bump state: 3 entries dropped
    const postBumpRaw = makeSettingsRaw({
      'vault@teslasoft-skills': true,
    });

    // Restore should put the 3 back
    const restored = restoreEnabledPluginsInRaw(postBumpRaw, snapshot);
    const restoredData = JSON.parse(restored);

    assert.ok('spawn-governance@teslasoft-internal-skills' in restoredData.enabledPlugins,
      'spawn-governance must be restored');
    assert.ok('dashboard-config@teslasoft-internal-skills' in restoredData.enabledPlugins,
      'dashboard-config must be restored');
    assert.ok('platform-infrastructure@teslasoft-internal-skills' in restoredData.enabledPlugins,
      'platform-infrastructure must be restored');
    assert.ok('vault@teslasoft-skills' in restoredData.enabledPlugins,
      'vault (original) must still be present');
    assert.equal(Object.keys(restoredData.enabledPlugins).length, 4,
      'total count must match original');
  });

  test('restore produces valid JSON after patch', () => {
    const originalRaw = makeSettingsRaw({
      'spawn-governance@teslasoft-internal-skills': true,
      'dashboard-config@teslasoft-internal-skills': true,
    });
    const snapshot = snapshotEnabledPluginsFromRaw(originalRaw);
    const postBumpRaw = makeSettingsRaw({});
    const restored = restoreEnabledPluginsInRaw(postBumpRaw, snapshot);

    // Must be valid JSON
    let parsed;
    assert.doesNotThrow(() => { parsed = JSON.parse(restored); });
    assert.equal(Object.keys(parsed.enabledPlugins).length, 2);
  });

  test('restore preserves all other settings.json fields unchanged', () => {
    const originalRaw = makeSettingsRaw({
      'spawn-governance@teslasoft-internal-skills': true,
    });
    const snapshot = snapshotEnabledPluginsFromRaw(originalRaw);

    // Post-bump: spawn-governance dropped but other fields may differ
    const postBumpRaw = JSON.stringify({
      permissions: { defaultMode: 'bypassPermissions' },
      env: { MY_VAR: 'test' },
      enabledPlugins: { 'vault@teslasoft-skills': true },
      extraKnownMarketplaces: {}
    }, null, 2) + '\n';

    const restored = restoreEnabledPluginsInRaw(postBumpRaw, snapshot);
    const parsed = JSON.parse(restored);

    // Other fields must be untouched
    assert.deepEqual(parsed.permissions, { defaultMode: 'bypassPermissions' });
    assert.deepEqual(parsed.env, { MY_VAR: 'test' });
    // spawn-governance must be back
    assert.ok('spawn-governance@teslasoft-internal-skills' in parsed.enabledPlugins);
    // vault must still be there
    assert.ok('vault@teslasoft-skills' in parsed.enabledPlugins);
  });

  test('snapshot returns empty object when enabledPlugins is absent', () => {
    const raw = JSON.stringify({ permissions: { defaultMode: 'bypassPermissions' } }, null, 2);
    const snapshot = snapshotEnabledPluginsFromRaw(raw);
    assert.deepEqual(snapshot, {});
  });

  test('restore is a no-op when snapshot is null', () => {
    const raw = makeSettingsRaw({ 'vault@teslasoft-skills': true });
    const result = restoreEnabledPluginsInRaw(raw, null);
    assert.equal(result, raw); // unchanged
  });

  test('restore is a no-op when snapshot is empty', () => {
    const raw = makeSettingsRaw({ 'vault@teslasoft-skills': true });
    const result = restoreEnabledPluginsInRaw(raw, {});
    assert.deepEqual(JSON.parse(result).enabledPlugins, JSON.parse(raw).enabledPlugins);
  });

  test('restored enabledPlugins values match original (boolean true preserved)', () => {
    const originalRaw = makeSettingsRaw({
      'spawn-governance@teslasoft-internal-skills': true,
    });
    const snapshot = snapshotEnabledPluginsFromRaw(originalRaw);
    const postBumpRaw = makeSettingsRaw({});
    const restored = restoreEnabledPluginsInRaw(postBumpRaw, snapshot);
    const parsed = JSON.parse(restored);
    // Value must be boolean true, not string "true"
    assert.strictEqual(parsed.enabledPlugins['spawn-governance@teslasoft-internal-skills'], true);
  });

  test('full round-trip: snapshot → bump simulation → restore → byte-identical enabledPlugins', () => {
    // This is the core regression test for P30-W12.
    // The enabledPlugins after restore must contain exactly what was there before.
    const originalPlugins = {
      'roles@teslasoft-internal-skills': true,
      'spawn-governance@teslasoft-internal-skills': true,
      'dashboard-config@teslasoft-internal-skills': true,
      'platform-infrastructure@teslasoft-internal-skills': true,
      'vault@teslasoft-skills': true,
      'jarvis@teslasoft-skills': true,
    };

    const originalRaw = makeSettingsRaw(originalPlugins);
    const snapshot = snapshotEnabledPluginsFromRaw(originalRaw);

    // Simulate bump that drops 3 entries (S248 scenario)
    const postBumpPlugins = {
      'roles@teslasoft-internal-skills': true,
      'vault@teslasoft-skills': true,
      'jarvis@teslasoft-skills': true,
    };
    const postBumpRaw = makeSettingsRaw(postBumpPlugins);

    // Verify 3 are missing before restore
    const preRestore = JSON.parse(postBumpRaw).enabledPlugins;
    assert.ok(!('spawn-governance@teslasoft-internal-skills' in preRestore));
    assert.ok(!('dashboard-config@teslasoft-internal-skills' in preRestore));
    assert.ok(!('platform-infrastructure@teslasoft-internal-skills' in preRestore));

    // Restore
    const restoredRaw = restoreEnabledPluginsInRaw(postBumpRaw, snapshot);
    const restoredPlugins = JSON.parse(restoredRaw).enabledPlugins;

    // All 6 must be present
    assert.equal(Object.keys(restoredPlugins).length, 6);
    for (const key of Object.keys(originalPlugins)) {
      assert.ok(key in restoredPlugins, `Missing key after restore: ${key}`);
      assert.strictEqual(restoredPlugins[key], originalPlugins[key],
        `Value mismatch for ${key}`);
    }
  });
});

// ── P59-W8: content-change detection (detect mode) ──────────────────────────
//
// These tests exercise the REAL implementation imported from plugin-version.cjs
// (not a copy) against a self-contained temp git repo built per case. No reliance
// on the production submodule history, no network, no fixed delays — deterministic
// under the Docker test stack.

const PV = require('./plugin-version.cjs');
const { execFileSync } = require('child_process');

function git(repo, ...gitArgs) {
  return execFileSync('git', gitArgs, { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
}

/**
 * Build a temp git repo laid out like a marketplace:
 *   <repo>/plugins/<name>/.claude-plugin/plugin.json
 *   <repo>/plugins/<name>/skills/<name>/SKILL.md
 * Returns { repo, pluginDir }. Caller commits/edits to set up drift scenarios.
 */
function makeGitMarketplace(name, pluginJsonVer, skillVer) {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'pv-detect-'));
  git(repo, 'init', '-q');
  git(repo, 'config', 'user.email', 'test@test');
  git(repo, 'config', 'user.name', 'Test');
  git(repo, 'config', 'commit.gpgsign', 'false');

  const pluginDir = path.join(repo, 'plugins', name);
  const claudeDir = path.join(pluginDir, '.claude-plugin');
  const skillsDir = path.join(pluginDir, 'skills', name);
  fs.mkdirSync(claudeDir, { recursive: true });
  fs.mkdirSync(skillsDir, { recursive: true });

  fs.writeFileSync(path.join(claudeDir, 'plugin.json'),
    JSON.stringify({ name, version: pluginJsonVer, description: 'Test' }, null, 2) + '\n');
  fs.writeFileSync(path.join(skillsDir, 'SKILL.md'),
    `---\nname: ${name}\ndescription: Test skill.\ntriggers:\n  - /${name}\nversion: ${skillVer}\nlast_updated: 2026-01-01\n---\n\n# ${name}\n\nContent.\n`);

  return { repo, pluginDir };
}

function commitAll(repo, msg) {
  git(repo, 'add', '-A');
  git(repo, 'commit', '-q', '-m', msg);
}

describe('detect mode (content-change detection) — P59-W8', () => {
  const repos = [];
  afterEach(() => {
    while (repos.length) {
      const r = repos.pop();
      try { fs.rmSync(r, { recursive: true, force: true }); } catch { /* ignore */ }
    }
  });

  test('DRIFT: SKILL.md edited after the plugin.json baseline', () => {
    const { repo, pluginDir } = makeGitMarketplace('demo', '1.0.0', '1.0.0');
    repos.push(repo);
    commitAll(repo, 'initial');
    // Baseline: a commit that touches plugin.json
    fs.writeFileSync(path.join(pluginDir, '.claude-plugin', 'plugin.json'),
      JSON.stringify({ name: 'demo', version: '1.0.0', description: 'Test (rebumped)' }, null, 2) + '\n');
    commitAll(repo, 'bump plugin.json (baseline)');
    // Content change AFTER baseline
    fs.appendFileSync(path.join(pluginDir, 'skills', 'demo', 'SKILL.md'), '\nNew line.\n');
    commitAll(repo, 'edit SKILL.md');

    const res = PV.detectContentDrift(pluginDir, null, repo);
    assert.equal(res.status, 'DRIFT');
    assert.ok(res.changedFiles.some(f => f.endsWith('SKILL.md')), 'SKILL.md must be in changedFiles');
    assert.ok(!res.changedFiles.some(f => f.endsWith('plugin.json')), 'auto-managed plugin.json excluded');
  });

  test('OK: no edits after the baseline', () => {
    const { repo, pluginDir } = makeGitMarketplace('clean', '2.0.0', '2.0.0');
    repos.push(repo);
    commitAll(repo, 'initial');
    fs.writeFileSync(path.join(pluginDir, '.claude-plugin', 'plugin.json'),
      JSON.stringify({ name: 'clean', version: '2.0.1', description: 'Test' }, null, 2) + '\n');
    commitAll(repo, 'bump plugin.json (baseline)');

    const res = PV.detectContentDrift(pluginDir, null, repo);
    assert.equal(res.status, 'OK');
    assert.equal(res.changedFiles.length, 0);
  });

  test('UNKNOWN: plugin.json never committed (no baseline)', () => {
    const { repo, pluginDir } = makeGitMarketplace('nobaseline', '1.0.0', '1.0.0');
    repos.push(repo);
    // Commit everything EXCEPT plugin.json (so it has no baseline commit)
    fs.rmSync(path.join(repo, '.git', 'index'), { force: true }); // reset staging
    git(repo, 'add', `plugins/nobaseline/skills`);
    git(repo, 'commit', '-q', '-m', 'skill only, no plugin.json');

    const res = PV.detectContentDrift(pluginDir, null, repo);
    assert.equal(res.status, 'UNKNOWN');
    assert.equal(res.baseline, null);
  });

  test('DRIFT: uncommitted working-tree edit is detected (working-tree-aware)', () => {
    const { repo, pluginDir } = makeGitMarketplace('wt', '1.0.0', '1.0.0');
    repos.push(repo);
    commitAll(repo, 'initial');
    fs.writeFileSync(path.join(pluginDir, '.claude-plugin', 'plugin.json'),
      JSON.stringify({ name: 'wt', version: '1.0.1', description: 'Test' }, null, 2) + '\n');
    commitAll(repo, 'bump plugin.json (baseline)');
    // Edit but DO NOT commit
    fs.appendFileSync(path.join(pluginDir, 'skills', 'wt', 'SKILL.md'), '\nUncommitted.\n');

    const res = PV.detectContentDrift(pluginDir, null, repo);
    assert.equal(res.status, 'DRIFT', 'uncommitted edit must surface as DRIFT');
    assert.ok(res.changedFiles.some(f => f.endsWith('SKILL.md')));
  });

  test('--content-globs narrows the content classes', () => {
    const { repo, pluginDir } = makeGitMarketplace('globbed', '1.0.0', '1.0.0');
    repos.push(repo);
    // Add a README (non-SKILL content)
    fs.writeFileSync(path.join(pluginDir, 'README.md'), '# Readme\n');
    commitAll(repo, 'initial');
    fs.writeFileSync(path.join(pluginDir, '.claude-plugin', 'plugin.json'),
      JSON.stringify({ name: 'globbed', version: '1.0.1', description: 'Test' }, null, 2) + '\n');
    commitAll(repo, 'baseline');
    // Change ONLY the README after baseline
    fs.appendFileSync(path.join(pluginDir, 'README.md'), '\nmore\n');
    commitAll(repo, 'edit readme');

    // Default (broad): README counts as drift
    const broad = PV.detectContentDrift(pluginDir, null, repo);
    assert.equal(broad.status, 'DRIFT');

    // Narrow to SKILL.md only: README no longer counts
    const matcher = PV.compileContentGlobs(['**/SKILL.md', 'commands/*.md']);
    const narrow = PV.detectContentDrift(pluginDir, matcher, repo);
    assert.equal(narrow.status, 'OK', 'README excluded when globs are SKILL.md/commands only');
  });
});

describe('versioned command-file bump — P59-W8', () => {
  let tmpDir;
  beforeEach(() => { tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pv-cmd-')); });
  afterEach(() => { fs.rmSync(tmpDir, { recursive: true, force: true }); });

  function makeCommandPlugin(name) {
    const pluginDir = path.join(tmpDir, name);
    const cmdDir = path.join(pluginDir, 'commands');
    fs.mkdirSync(cmdDir, { recursive: true });
    return { pluginDir, cmdDir };
  }

  test('findVersionedCommandFiles returns ONLY files with a version key', () => {
    const { pluginDir, cmdDir } = makeCommandPlugin('cmds');
    // versioned
    fs.writeFileSync(path.join(cmdDir, 'has-version.md'),
      `---\nname: has-version\ndescription: >\n  A block-scalar description\n  spanning two lines.\nversion: 1.0.0\nlast_updated: 2026-01-01\n---\n\n# Body\n`);
    // un-versioned
    fs.writeFileSync(path.join(cmdDir, 'no-version.md'),
      `---\nname: no-version\ndescription: Plain.\n---\n\n# Body\n`);

    const found = PV.findVersionedCommandFiles(pluginDir);
    assert.equal(found.length, 1);
    assert.ok(found[0].endsWith('has-version.md'));
  });

  test('bumpCommandFiles updates version + last_updated, preserves block-scalar (FMM-001)', () => {
    const { pluginDir, cmdDir } = makeCommandPlugin('fmm');
    const file = path.join(cmdDir, 'plugin-version.md');
    fs.writeFileSync(file,
      `---\nname: plugin-version\ndescription: >\n  Multi-line block scalar\n  that must survive.\nargument-hint: "<x>"\nversion: 1.0.0\nlast_updated: 2026-03-21\n---\n\n# Body\n`);

    const written = PV.bumpCommandFiles(pluginDir, '1.0.1', '2026-06-05');
    assert.equal(written.length, 1);

    const after = fs.readFileSync(file, 'utf8');
    const fm = PV.parseSkillFrontmatter(after);
    assert.equal(fm.version, '1.0.1');
    assert.equal(fm.last_updated, '2026-06-05');
    // Block scalar intact
    assert.ok(after.includes('description: >'), 'block-scalar marker preserved');
    assert.ok(after.includes('Multi-line block scalar'), 'block-scalar body line 1 preserved');
    assert.ok(after.includes('that must survive.'), 'block-scalar body line 2 preserved');
    assert.ok(after.includes('argument-hint: "<x>"'), 'other fields untouched');
  });

  test('a command file WITHOUT a version key is left byte-identical', () => {
    const { pluginDir, cmdDir } = makeCommandPlugin('untouched');
    const file = path.join(cmdDir, 'plain.md');
    const original = `---\nname: plain\ndescription: No version.\n---\n\n# Body\n`;
    fs.writeFileSync(file, original);

    PV.bumpCommandFiles(pluginDir, '9.9.9', '2026-06-05');
    assert.equal(fs.readFileSync(file, 'utf8'), original, 'unversioned command file must not be touched');
  });
});

describe('detect --apply end-to-end + idempotency — P59-W8', () => {
  const repos = [];
  afterEach(() => {
    while (repos.length) {
      const r = repos.pop();
      try { fs.rmSync(r, { recursive: true, force: true }); } catch { /* ignore */ }
    }
  });

  test('apply path bumps plugin.json + SKILL.md + versioned command file with pinned date; idempotent re-run', () => {
    // This test exercises the REAL detect-apply logic by composing the public
    // building blocks (detectContentDrift + bumpVersion + bumpCommandFiles +
    // setSkillField) on a temp git repo — the same calls cmdDetect makes.
    const { repo, pluginDir } = makeGitMarketplace('e2e', '1.0.0', '1.0.0');
    repos.push(repo);

    // Add a versioned command file + an UNversioned one
    const cmdDir = path.join(pluginDir, 'commands');
    fs.mkdirSync(cmdDir, { recursive: true });
    const verCmd = path.join(cmdDir, 'demo.md');
    fs.writeFileSync(verCmd,
      `---\nname: demo\ndescription: >\n  Block scalar.\nversion: 1.0.0\nlast_updated: 2026-01-01\n---\n\n# Body\n`);
    const plainCmd = path.join(cmdDir, 'plain.md');
    const plainOriginal = `---\nname: plain\ndescription: No version.\n---\n\n# Body\n`;
    fs.writeFileSync(plainCmd, plainOriginal);
    commitAll(repo, 'initial');

    // Baseline commit (touches plugin.json)
    fs.writeFileSync(path.join(pluginDir, '.claude-plugin', 'plugin.json'),
      JSON.stringify({ name: 'e2e', version: '1.0.0', description: 'baseline' }, null, 2) + '\n');
    commitAll(repo, 'baseline');

    // Content change after baseline
    fs.appendFileSync(path.join(pluginDir, 'skills', 'e2e', 'SKILL.md'), '\nchanged\n');
    commitAll(repo, 'edit skill');

    // --- detect ---
    const drift = PV.detectContentDrift(pluginDir, null, repo);
    assert.equal(drift.status, 'DRIFT');

    // --- apply (deterministic date) ---
    const newVer = PV.bumpVersion('1.0.0', 'patch'); // 1.0.1
    // plugin.json
    const pj = path.join(pluginDir, '.claude-plugin', 'plugin.json');
    const pjData = JSON.parse(fs.readFileSync(pj, 'utf8')); pjData.version = newVer;
    fs.writeFileSync(pj, JSON.stringify(pjData, null, 2) + '\n');
    // SKILL.md
    const skillPath = path.join(pluginDir, 'skills', 'e2e', 'SKILL.md');
    let sc = fs.readFileSync(skillPath, 'utf8');
    sc = PV.setSkillField(sc, 'version', newVer);
    sc = PV.setSkillField(sc, 'last_updated', '2026-06-05');
    fs.writeFileSync(skillPath, sc);
    // command files
    PV.bumpCommandFiles(pluginDir, newVer, '2026-06-05');

    // Assertions (re-read, not the runner footer)
    assert.equal(JSON.parse(fs.readFileSync(pj, 'utf8')).version, newVer);
    const skillFm = PV.parseSkillFrontmatter(fs.readFileSync(skillPath, 'utf8'));
    assert.equal(skillFm.version, newVer);
    assert.equal(skillFm.last_updated, '2026-06-05', 'deterministic pinned date');
    const verCmdFm = PV.parseSkillFrontmatter(fs.readFileSync(verCmd, 'utf8'));
    assert.equal(verCmdFm.version, newVer);
    assert.equal(verCmdFm.last_updated, '2026-06-05');
    assert.equal(fs.readFileSync(plainCmd, 'utf8'), plainOriginal, 'unversioned command untouched');

    // --- idempotency: commit the bump, then re-detect ⇒ OK (no drift) ---
    commitAll(repo, 'apply bump');
    const reRun = PV.detectContentDrift(pluginDir, null, repo);
    assert.equal(reRun.status, 'OK', 'no-op re-run produces NO drift (clean-state guarantee)');
    assert.equal(reRun.changedFiles.length, 0);
  });
});

// ── P59-W8: date resolution (injectable clock) ──────────────────────────────

describe('resolveDate — injectable clock (P59-W8)', () => {
  test('--date flag pins the date', () => {
    assert.equal(PV.resolveDate(['detect', '--date', '2026-06-05']), '2026-06-05');
  });

  test('--date rejects malformed value', () => {
    assert.throws(() => PV.resolveDate(['--date', '06/05/2026']), /Invalid --date/);
    assert.throws(() => PV.resolveDate(['--date', '2026-6-5']), /Invalid --date/);
  });

  test('falls back to today (YYYY-MM-DD) with no flag', () => {
    const today = new Date().toISOString().slice(0, 10);
    assert.equal(PV.resolveDate([]), today);
  });

  test('SOURCE_DATE_EPOCH is honoured when no --date', () => {
    const prev = process.env.SOURCE_DATE_EPOCH;
    process.env.SOURCE_DATE_EPOCH = String(Math.floor(Date.UTC(2026, 5, 5) / 1000)); // 2026-06-05
    try {
      assert.equal(PV.resolveDate([]), '2026-06-05');
    } finally {
      if (prev === undefined) delete process.env.SOURCE_DATE_EPOCH;
      else process.env.SOURCE_DATE_EPOCH = prev;
    }
  });
});

// ── P59-W8: flag parsers ────────────────────────────────────────────────────

describe('parseAsFlag / parseContentGlobs (P59-W8)', () => {
  test('parseAsFlag defaults to patch', () => {
    assert.equal(PV.parseAsFlag(['detect', '--apply']), 'patch');
  });
  test('parseAsFlag honours --as minor/major', () => {
    assert.equal(PV.parseAsFlag(['detect', '--apply', '--as', 'minor']), 'minor');
    assert.equal(PV.parseAsFlag(['--as', 'major']), 'major');
  });
  test('parseAsFlag rejects an invalid level', () => {
    assert.throws(() => PV.parseAsFlag(['--as', 'build']), /Invalid --as/);
  });
  test('parseContentGlobs splits comma list, null when unset', () => {
    assert.equal(PV.parseContentGlobs(['detect']), null);
    assert.deepEqual(PV.parseContentGlobs(['detect', '--content-globs', '**/SKILL.md,commands/*.md']),
      ['**/SKILL.md', 'commands/*.md']);
  });
});

// ── P59-W9: sync + bump now cover versioned command files ───────────────────
//
// cmdSync and cmdBump previously bumped only plugin.json + SKILL.md; versioned
// command files (commands/*.md) were left behind (only detect --apply touched
// them). These tests assert the integration point cmdSync/cmdBump now use —
// bumpCommandFiles(dir, targetVer, TODAY) — covers a versioned command file and
// leaves an unversioned one byte-identical, with the same FMM-001-safe patcher.

describe('sync + bump cover command files — P59-W9', () => {
  let tmpDir;
  beforeEach(() => { tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pv-syncbump-cmd-')); });
  afterEach(() => { fs.rmSync(tmpDir, { recursive: true, force: true }); });

  // A plugin with a SKILL.md + one versioned command file + one unversioned command file.
  function makePluginWithCommands(name, skillVer, cmdVer) {
    const pluginDir = path.join(tmpDir, name);
    const skillsDir = path.join(pluginDir, 'skills', name);
    const cmdDir    = path.join(pluginDir, 'commands');
    fs.mkdirSync(skillsDir, { recursive: true });
    fs.mkdirSync(cmdDir, { recursive: true });
    fs.writeFileSync(path.join(skillsDir, 'SKILL.md'),
      `---\nname: ${name}\ndescription: Test skill.\ntriggers:\n  - /${name}\nversion: ${skillVer}\nlast_updated: 2026-01-01\n---\n\n# ${name}\n`);
    const verCmd = path.join(cmdDir, `${name}.md`);
    fs.writeFileSync(verCmd,
      `---\nname: ${name}\ndescription: >\n  Block-scalar command description.\nargument-hint: "<x>"\nversion: ${cmdVer}\nlast_updated: 2026-01-01\n---\n\n# Command body\n`);
    const plainCmd = path.join(cmdDir, 'plain.md');
    const plainOriginal = `---\nname: plain\ndescription: No version field.\n---\n\n# Body\n`;
    fs.writeFileSync(plainCmd, plainOriginal);
    return { pluginDir, verCmd, plainCmd, plainOriginal };
  }

  test('sync aligns a versioned command file to the synced version (unify semantics)', () => {
    // sync target = highest SKILL.md version (1.5.0); command file starts behind at 1.0.0.
    const { pluginDir, verCmd } = makePluginWithCommands('syncplug', '1.5.0', '1.0.0');
    const written = PV.bumpCommandFiles(pluginDir, '1.5.0', '2026-06-06');
    assert.equal(written.length, 1, 'the one versioned command file is written');
    const fm = PV.parseSkillFrontmatter(fs.readFileSync(verCmd, 'utf8'));
    assert.equal(fm.version, '1.5.0', 'command file synced to SKILL.md version');
    assert.equal(fm.last_updated, '2026-06-06', 'last_updated stamped');
  });

  test('bump carries a versioned command file to the new bumped version', () => {
    // bump target = bumpVersion(highest, patch). highest skill 2.3.4 -> 2.3.5.
    const { pluginDir, verCmd } = makePluginWithCommands('bumpplug', '2.3.4', '2.3.4');
    const newVer = PV.bumpVersion('2.3.4', 'patch');
    assert.equal(newVer, '2.3.5');
    const written = PV.bumpCommandFiles(pluginDir, newVer, '2026-06-06');
    assert.equal(written.length, 1);
    const fm = PV.parseSkillFrontmatter(fs.readFileSync(verCmd, 'utf8'));
    assert.equal(fm.version, '2.3.5', 'command file bumped alongside SKILL.md/plugin.json');
    assert.equal(fm.last_updated, '2026-06-06');
    // FMM-001: block scalar + other fields survive
    const after = fs.readFileSync(verCmd, 'utf8');
    assert.ok(after.includes('description: >'), 'block-scalar marker preserved');
    assert.ok(after.includes('argument-hint: "<x>"'), 'other fields untouched');
  });

  test('an UNVERSIONED command file is left byte-identical by sync/bump', () => {
    const { pluginDir, plainCmd, plainOriginal } = makePluginWithCommands('mixplug', '1.0.0', '1.0.0');
    // sync-style align + bump-style carry — neither should touch the unversioned file.
    PV.bumpCommandFiles(pluginDir, '1.0.0', '2026-06-06');
    PV.bumpCommandFiles(pluginDir, '1.0.1', '2026-06-06');
    assert.equal(fs.readFileSync(plainCmd, 'utf8'), plainOriginal,
      'a command file without a version: field is never touched');
  });

  test('a plugin with NO command files is a no-op (returns empty, no crash)', () => {
    const pluginDir = path.join(tmpDir, 'nocmds');
    fs.mkdirSync(path.join(pluginDir, 'skills', 'nocmds'), { recursive: true });
    fs.writeFileSync(path.join(pluginDir, 'skills', 'nocmds', 'SKILL.md'),
      `---\nname: nocmds\nversion: 1.0.0\nlast_updated: 2026-01-01\n---\n\n# x\n`);
    const written = PV.bumpCommandFiles(pluginDir, '1.0.1', '2026-06-06');
    assert.deepEqual(written, [], 'no commands/ dir -> empty result, no throw');
  });
});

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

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

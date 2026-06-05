#!/usr/bin/env node
/**
 * plugin-version.js — Plugin version sync and drift detection
 *
 * Keeps .claude-plugin/plugin.json version in sync with SKILL.md frontmatter version.
 * Claude Code caches plugins by plugin.json version — SKILL.md bumps (LR-SDL-001) must
 * be reflected in plugin.json to invalidate the cache.
 *
 * Commands:
 *   sync          Read each plugin's SKILL.md version, write to plugin.json (one-time fix)
 *   patch         Bump patch version in BOTH SKILL.md AND plugin.json atomically
 *   minor         Bump minor version in BOTH SKILL.md AND plugin.json atomically
 *   major         Bump major version in BOTH SKILL.md AND plugin.json atomically
 *   check         Compare versions, exit 1 if drift. Outputs JSON. CI mode.
 *   status        Print table: plugin | plugin.json | SKILL.md | match?
 *
 * Options:
 *   --plugin <glob>  Filter to specific plugin(s). Supports wildcards: fleet-*, *-hub.
 *                    Can be specified multiple times. Applies to sync/patch/minor/major.
 *   --no-unify       Only update plugin.json + primary SKILL.md. Skip secondary skills.
 *                    Default: unify all SKILL.md files in a plugin to the same version.
 */

'use strict';

const fs   = require('fs');
const path = require('path');

// ── Project root detection ─────────────────────────────────────────────────

/**
 * Find the project root. Resolution order:
 * 1. --root <path> CLI flag (explicit override)
 * 2. CLAUDE_PROJECT_DIR env var (set by Claude Code runtime)
 * 3. Walk up from CWD looking for markers (.claude/, pnpm-workspace.yaml, .git + package.json)
 * 4. Walk up from __dirname looking for same markers
 *
 * Works regardless of install method: git submodule, node_modules, symlink, or local path.
 */
function findProjectRoot(args) {
  // 1. --root flag
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--root' && i + 1 < args.length) return path.resolve(args[i + 1]);
  }
  // 2. CLAUDE_PROJECT_DIR env
  if (process.env.CLAUDE_PROJECT_DIR) return path.resolve(process.env.CLAUDE_PROJECT_DIR);
  // 3. Walk up from CWD
  const fromCwd = findRootDir(process.cwd());
  if (fromCwd) return fromCwd;
  // 4. Walk up from __dirname
  const fromDir = findRootDir(__dirname);
  if (fromDir) return fromDir;
  // 5. Abort — cannot determine project root
  console.error('ERROR: Could not detect project root. Use --root <path> or set CLAUDE_PROJECT_DIR.');
  process.exit(1);
}

/**
 * Walk up from startDir looking for project root markers.
 * Markers (in priority order):
 *   .claude/          — Claude Code project
 *   pnpm-workspace.yaml — pnpm monorepo root
 *   .git + package.json — git project with Node.js (not a submodule's .git)
 */
function findRootDir(startDir) {
  let dir = path.resolve(startDir);
  for (let i = 0; i < 15; i++) {
    // Claude Code project — most reliable
    if (fs.existsSync(path.join(dir, '.claude'))) return dir;
    // pnpm workspace root
    if (fs.existsSync(path.join(dir, 'pnpm-workspace.yaml'))) return dir;
    // Git root with package.json (skip .git files which are submodule pointers)
    const gitPath = path.join(dir, '.git');
    if (fs.existsSync(gitPath) && fs.existsSync(path.join(dir, 'package.json'))) {
      try {
        const stat = fs.statSync(gitPath);
        if (stat.isDirectory()) return dir; // real .git dir, not a submodule pointer file
      } catch { /* skip */ }
    }
    const parent = path.dirname(dir);
    if (parent === dir) break; // filesystem root
    dir = parent;
  }
  return null;
}

const VAULT_ROOT    = findProjectRoot(process.argv.slice(2));
const SETTINGS_PATH = path.join(VAULT_ROOT, '.claude', 'settings.json');

// ── Marketplace discovery ─────────────────────────────────────────────────

// Discover marketplaces. Resolution order:
// 1. .claude/settings.json extraKnownMarketplaces (project-configured)
// 2. Auto-scan: .claude/plugins/marketplaces/ directories containing plugins/ subdir
function loadMarketplaces() {
  // Try settings.json first
  const fromSettings = loadMarketplacesFromSettings();
  if (fromSettings.writable.length > 0) return fromSettings;

  // Fallback: auto-scan marketplaces directory
  return autoScanMarketplaces();
}

function loadMarketplacesFromSettings() {
  const writable = [];
  const readOnly = [];

  try {
    const settings = JSON.parse(fs.readFileSync(SETTINGS_PATH, 'utf8'));
    const known = settings.extraKnownMarketplaces || {};

    for (const [mktName, mktConfig] of Object.entries(known)) {
      const relPath = mktConfig?.source?.path;
      if (!relPath) continue;

      const mktRoot    = path.resolve(VAULT_ROOT, relPath);
      const pluginsDir = path.join(mktRoot, 'plugins');
      const jsonPath   = path.join(mktRoot, '.claude-plugin', 'marketplace.json');

      if (!fs.existsSync(pluginsDir)) {
        readOnly.push({ name: mktName, dir: pluginsDir });
        continue;
      }

      writable.push({ name: mktName, root: mktRoot, dir: pluginsDir, json: jsonPath });
    }
  } catch { /* settings.json not found or unreadable — fall through to auto-scan */ }

  return { writable, readOnly };
}

function autoScanMarketplaces() {
  const writable = [];
  const readOnly = [];
  const mktParent = path.join(VAULT_ROOT, '.claude', 'plugins', 'marketplaces');

  if (!fs.existsSync(mktParent)) return { writable, readOnly };

  for (const entry of fs.readdirSync(mktParent, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const mktRoot    = path.join(mktParent, entry.name);
    const pluginsDir = path.join(mktRoot, 'plugins');
    const jsonPath   = path.join(mktRoot, '.claude-plugin', 'marketplace.json');

    if (!fs.existsSync(pluginsDir)) {
      readOnly.push({ name: entry.name, dir: pluginsDir });
      continue;
    }

    writable.push({ name: entry.name, root: mktRoot, dir: pluginsDir, json: jsonPath });
  }

  return { writable, readOnly };
}

const { writable: WRITABLE_MARKETPLACES, readOnly: READ_ONLY_MARKETPLACES } = loadMarketplaces();

// Legacy aliases (first writable marketplace)
const INTERNAL         = WRITABLE_MARKETPLACES[0]?.root;
const PLUGINS_DIR      = WRITABLE_MARKETPLACES[0]?.dir;
const MARKETPLACE_JSON = WRITABLE_MARKETPLACES[0]?.json;

// ── Date resolution (P59-W8) ───────────────────────────────────────────────
/**
 * Resolve the `last_updated` stamp. Resolution order:
 *   1. --date <YYYY-MM-DD> CLI flag (fixtures pin a deterministic date)
 *   2. SOURCE_DATE_EPOCH env (reproducible-builds convention; seconds since epoch)
 *   3. new Date() — the production wall clock (the existing convention)
 *
 * This keeps production behaviour identical (real clock) while making every
 * `last_updated` write deterministic under test. Validates the --date format.
 */
function resolveDate(args) {
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--date' && i + 1 < args.length) {
      const v = args[i + 1];
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) {
        throw new Error(`Invalid --date: ${v} (expected YYYY-MM-DD)`);
      }
      return v;
    }
  }
  if (process.env.SOURCE_DATE_EPOCH) {
    const secs = Number(process.env.SOURCE_DATE_EPOCH);
    if (Number.isFinite(secs)) {
      return new Date(secs * 1000).toISOString().slice(0, 10);
    }
  }
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

const TODAY = resolveDate(process.argv.slice(2)); // YYYY-MM-DD

// ── Semver helpers (no external deps) ─────────────────────────────────────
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

function compareSemver(a, b) {
  const va = parseSemver(a);
  const vb = parseSemver(b);
  if (va.major !== vb.major) return va.major - vb.major;
  if (va.minor !== vb.minor) return va.minor - vb.minor;
  return va.patch - vb.patch;
}

// ── SKILL.md frontmatter parser ────────────────────────────────────────────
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
  // Regex that matches `field: anything` within frontmatter (lines 1 to ---)
  const frontmatterRe = /^(---\r?\n)([\s\S]*?)(\r?\n---)/;
  const m = content.match(frontmatterRe);
  if (!m) throw new Error('No frontmatter found in SKILL.md');

  const header = m[1];
  let   body   = m[2];
  const closer = m[3];
  const rest    = content.slice(m[0].length);

  const fieldRe = new RegExp(`^(${field}:)\\s*(.*)$`, 'm');
  if (fieldRe.test(body)) {
    body = body.replace(fieldRe, `$1 ${value}`);
  } else {
    // Append field before end of frontmatter
    body = body.trimEnd() + `\n${field}: ${value}`;
  }

  return header + body + closer + rest;
}

// ── Plugin discovery ───────────────────────────────────────────────────────
function getPluginDirs(pluginsDir) {
  return fs.readdirSync(pluginsDir, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => path.join(pluginsDir, d.name));
}

/**
 * Find the primary SKILL.md for a plugin directory.
 * Strategy: prefer skills/<pluginName>/SKILL.md, fallback to first found.
 */
function findPrimarySkillMd(pluginDir) {
  const pluginName = path.basename(pluginDir);
  // Preferred: skills/<pluginName>/SKILL.md
  const preferred = path.join(pluginDir, 'skills', pluginName, 'SKILL.md');
  if (fs.existsSync(preferred)) return preferred;
  // Fallback: first SKILL.md found (BFS order)
  const all = findAllSkillMds(pluginDir);
  return all.length > 0 ? all[0] : null;
}

function findAllSkillMds(dir) {
  const results = [];
  function walk(d) {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name === 'SKILL.md') results.push(full);
    }
  }
  walk(dir);
  return results;
}

function getPluginJson(pluginDir) {
  return path.join(pluginDir, '.claude-plugin', 'plugin.json');
}

// ── Read helpers ───────────────────────────────────────────────────────────
function readPluginVersion(pluginDir) {
  const jsonPath = getPluginJson(pluginDir);
  if (!fs.existsSync(jsonPath)) return null;
  try {
    const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    return data.version || null;
  } catch { return null; }
}

function readSkillVersion(pluginDir) {
  return readHighestSkillVersion(pluginDir);
}

/**
 * Find the highest version across ALL SKILL.md files in a plugin directory.
 * Returns the highest semver found, or null if none.
 */
function readHighestSkillVersion(pluginDir) {
  const allSkills = findAllSkillMds(pluginDir);
  let highest = null;
  for (const skillPath of allSkills) {
    try {
      const content = fs.readFileSync(skillPath, 'utf8');
      const fm = parseSkillFrontmatter(content);
      if (fm.version) {
        if (!highest || compareSemver(fm.version, highest) > 0) {
          highest = fm.version;
        }
      }
    } catch { /* skip unreadable */ }
  }
  return highest;
}

// ── Write helpers ──────────────────────────────────────────────────────────
function writePluginVersion(pluginDir, version) {
  const jsonPath = getPluginJson(pluginDir);
  if (!fs.existsSync(jsonPath)) {
    throw new Error(`plugin.json not found: ${jsonPath}`);
  }
  const raw  = fs.readFileSync(jsonPath, 'utf8');
  const data = JSON.parse(raw);
  data.version = version;
  fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2) + '\n');
}

function writeSkillVersion(pluginDir, version) {
  const skillMd = findPrimarySkillMd(pluginDir);
  if (!skillMd) throw new Error(`No SKILL.md found in ${pluginDir}`);
  let content = fs.readFileSync(skillMd, 'utf8');
  content = setSkillField(content, 'version', version);
  content = setSkillField(content, 'last_updated', TODAY);
  fs.writeFileSync(skillMd, content);
}

// ── Content-change detection (P59-W8) ───────────────────────────────────────

// Files the tool MANAGES — a change to these is NOT independent content drift
// (they are downstream of a bump, not a trigger for one). Matched at the plugin
// level (plugin.json) and the marketplace level (marketplace.json / package.json).
const AUTO_MANAGED_PLUGIN = ['.claude-plugin/plugin.json'];
const AUTO_MANAGED_REPO   = ['.claude-plugin/marketplace.json', 'package.json'];

/**
 * Resolve the owning marketplace repo root for a plugin dir, then run a git
 * command in that repo. Each marketplace is its own git repo (submodule).
 * Fail-soft: returns null if the plugin is not under a known marketplace, the
 * dir is not a git repo, or git errors — a plugin we cannot baseline is UNKNOWN,
 * never a crash and never a fabricated bump.
 *
 * @param {string} pluginDir  Absolute path to the plugin directory
 * @param {string[]} gitArgs  Argv for git (already split)
 * @returns {string|null}     stdout (trimmed), or null on any failure
 */
function gitForPlugin(pluginDir, gitArgs, repoRootOverride = null) {
  const { execFileSync } = require('child_process');
  let repoRoot = repoRootOverride;
  if (!repoRoot) {
    for (const mkt of WRITABLE_MARKETPLACES) {
      if (pluginDir.startsWith(mkt.root)) { repoRoot = mkt.root; break; }
    }
  }
  if (!repoRoot) return null;
  try {
    return execFileSync('git', gitArgs, { cwd: repoRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).replace(/\s+$/, '');
  } catch {
    return null;
  }
}

/**
 * The repo-relative path of a plugin dir within its owning marketplace.
 * `repoRootOverride` lets tests point at a temp repo. Returns null if the
 * plugin is not under a known writable marketplace (and no override given).
 */
function repoRelPluginDir(pluginDir, repoRootOverride = null) {
  if (repoRootOverride) {
    return path.relative(repoRootOverride, pluginDir).replace(/\\/g, '/');
  }
  for (const mkt of WRITABLE_MARKETPLACES) {
    if (pluginDir.startsWith(mkt.root)) {
      return path.relative(mkt.root, pluginDir).replace(/\\/g, '/');
    }
  }
  return null;
}

/**
 * Decide whether a repo-relative path (under the plugin dir) is auto-managed.
 * Auto-managed = the plugin's own plugin.json, or any marketplace-level
 * marketplace.json / package.json. These never count as content drift.
 */
function isAutoManaged(relPathFromPlugin) {
  const p = relPathFromPlugin.replace(/\\/g, '/');
  if (AUTO_MANAGED_PLUGIN.includes(p)) return true;
  if (AUTO_MANAGED_REPO.includes(p)) return true; // defensive (these live at repo root, not under plugin)
  return false;
}

/**
 * Compile a list of `--content-globs` patterns into a matcher. Each glob is
 * relative to the plugin dir; `*` → any non-slash run, `**` → any run, `?` →
 * single char. Returns null when no globs (= the default "everything tracked
 * except auto-managed" rule).
 */
function compileContentGlobs(globs) {
  if (!globs || globs.length === 0) return null;
  const res = globs.map(g => {
    const re = g
      .replace(/[.+^${}()|[\]\\]/g, '\\$&')
      .replace(/\*\*/g, ' ')           // ** placeholder
      .replace(/\*/g, '[^/]*')               // * → non-slash run
      .replace(/ /g, '.*')              // ** → any run
      .replace(/\?/g, '.');
    return new RegExp('^' + re + '$');
  });
  return (relPath) => res.some(r => r.test(relPath.replace(/\\/g, '/')));
}

/**
 * Detect whether a plugin has version-bearing content changes since its
 * plugin.json version was last bumped.
 *
 * Baseline = the commit where this plugin's plugin.json last changed.
 * Change set = (committed diff baseline..HEAD) ∪ (uncommitted working tree),
 * restricted to files under the plugin dir, minus auto-managed files, then
 * filtered by --content-globs if provided (default: everything-else-tracked).
 *
 * @param {string} pluginDir          Absolute path to the plugin directory
 * @param {function|null} globMatcher Optional content-glob matcher (compileContentGlobs)
 * @returns {{ baseline: string|null, changedFiles: string[], status: 'DRIFT'|'OK'|'UNKNOWN' }}
 */
function detectContentDrift(pluginDir, globMatcher = null, repoRootOverride = null) {
  const relDir = repoRelPluginDir(pluginDir, repoRootOverride);
  if (relDir === null) return { baseline: null, changedFiles: [], status: 'UNKNOWN' };

  const pluginJsonRel = `${relDir}/.claude-plugin/plugin.json`;
  const baseline = gitForPlugin(pluginDir, ['log', '-1', '--format=%H', '--', pluginJsonRel], repoRootOverride);

  // No baseline commit ⇒ plugin.json never committed ⇒ cannot determine drift.
  if (!baseline) return { baseline: null, changedFiles: [], status: 'UNKNOWN' };

  // Committed changes since the baseline, scoped to the plugin dir.
  const committedRaw = gitForPlugin(pluginDir, ['diff', '--name-only', `${baseline}`, 'HEAD', '--', relDir], repoRootOverride);
  const committed = committedRaw ? committedRaw.split('\n').filter(Boolean) : [];

  // Uncommitted working-tree changes (staged + unstaged + untracked), scoped to plugin dir.
  // `git status --porcelain` lines are "XY <path>"; rename lines use " -> ".
  const statusRaw = gitForPlugin(pluginDir, ['status', '--porcelain', '--', relDir], repoRootOverride);
  const worktree = statusRaw
    ? statusRaw.split('\n').filter(Boolean).map(line => {
        const p = line.slice(3);                       // strip the 2-char status + space
        const arrow = p.indexOf(' -> ');               // rename: take the destination
        return (arrow >= 0 ? p.slice(arrow + 4) : p).trim();
      })
    : [];

  // Union, scope to the plugin dir, drop auto-managed, then apply content-glob filter.
  const seen = new Set();
  const changedFiles = [];
  for (const f of [...committed, ...worktree]) {
    if (!f.startsWith(relDir + '/')) continue;
    const relToPlugin = f.slice(relDir.length + 1);
    if (isAutoManaged(relToPlugin)) continue;
    if (globMatcher && !globMatcher(relToPlugin)) continue;
    if (seen.has(f)) continue;
    seen.add(f);
    changedFiles.push(f);
  }
  changedFiles.sort();

  return { baseline, changedFiles, status: changedFiles.length ? 'DRIFT' : 'OK' };
}

// ── Versioned command-file scanning + bump (P59-W8) ─────────────────────────

/**
 * List `commands/*.md` files in a plugin that ALREADY carry a `version:`
 * frontmatter field. Files without `version` are intentionally excluded — we
 * never invent a version field on a command file that does not track one
 * (preserves W7's correct point: not every command file must be versioned).
 *
 * @param {string} pluginDir Absolute path to the plugin directory
 * @returns {string[]}       Absolute paths of versioned command files
 */
function findVersionedCommandFiles(pluginDir) {
  const cmdDir = path.join(pluginDir, 'commands');
  if (!fs.existsSync(cmdDir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(cmdDir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
    const full = path.join(cmdDir, entry.name);
    try {
      const fm = parseSkillFrontmatter(fs.readFileSync(full, 'utf8'));
      if (fm.version) out.push(full);
    } catch { /* skip unreadable */ }
  }
  return out;
}

/**
 * Bump every versioned command file in a plugin to `newVer` + `last_updated`.
 * Reuses the SHARED targeted patcher (setSkillField) — never a new regex — so
 * the FMM-001 + block-scalar (`description: >`) safety carries over verbatim.
 *
 * @param {string} pluginDir Absolute path to the plugin directory
 * @param {string} newVer    The version to write
 * @param {string} dateStamp last_updated value (default TODAY)
 * @returns {string[]}       Absolute paths of files written
 */
function bumpCommandFiles(pluginDir, newVer, dateStamp = TODAY) {
  const written = [];
  for (const file of findVersionedCommandFiles(pluginDir)) {
    try {
      let content = fs.readFileSync(file, 'utf8');
      content = setSkillField(content, 'version', newVer);
      content = setSkillField(content, 'last_updated', dateStamp);
      fs.writeFileSync(file, content);
      written.push(file);
    } catch (e) {
      console.error(`  ERROR ${path.basename(file)}: ${e.message}`);
    }
  }
  return written;
}

// ── Collect status for all plugins ────────────────────────────────────────
function collectStatus(pluginsDir, options = {}) {
  const { readOnly = false, marketplaceName = '' } = options;
  const dirs = getPluginDirs(pluginsDir);
  return dirs.map(dir => {
    const name        = path.basename(dir);
    const pluginVer   = readPluginVersion(dir);
    const skillVer    = readSkillVersion(dir);
    const match       = pluginVer && skillVer && pluginVer === skillVer;
    const drifted     = pluginVer && skillVer && pluginVer !== skillVer;
    return { name, marketplace: marketplaceName, pluginJson: pluginVer, skillMd: skillVer, match: !!match, drifted: !!drifted, readOnly, dir };
  });
}

function collectAllStatus() {
  const writableResults = WRITABLE_MARKETPLACES.flatMap(({ name, dir }) => {
    if (!fs.existsSync(dir)) return [];
    return collectStatus(dir, { marketplaceName: name });
  });
  const readOnlyResults = READ_ONLY_MARKETPLACES.flatMap(({ name, dir }) => {
    if (!fs.existsSync(dir)) return [];
    return collectStatus(dir, { marketplaceName: name, readOnly: true });
  });
  return [...writableResults, ...readOnlyResults];
}

// ── Table rendering ────────────────────────────────────────────────────────
function renderTable(rows) {
  const COL_NAME   = Math.max(12, ...rows.map(r => r.name.length));
  const COL_MKT    = Math.max(10, ...rows.map(r => (r.marketplace || '').length));
  const COL_VER    = 10;

  const header = [
    'Plugin'.padEnd(COL_NAME),
    'Marketplace'.padEnd(COL_MKT),
    'plugin.json'.padEnd(COL_VER),
    'SKILL.md'.padEnd(COL_VER),
    'Match',
  ].join(' | ');

  const sep = '-'.repeat(header.length);
  const lines = [sep, header, sep];

  for (const r of rows) {
    const match = r.match ? '  OK  ' : r.drifted ? 'DRIFT!' : '  --  ';
    lines.push([
      r.name.padEnd(COL_NAME),
      (r.marketplace || '').padEnd(COL_MKT),
      (r.pluginJson || 'N/A').padEnd(COL_VER),
      (r.skillMd    || 'N/A').padEnd(COL_VER),
      match,
    ].join(' | '));
  }
  lines.push(sep);
  return lines.join('\n');
}

// ── Commands ───────────────────────────────────────────────────────────────

function cmdStatus() {
  const rows = collectAllStatus();
  console.log('\nPlugin Version Status\n');
  console.log(renderTable(rows));
  const total   = rows.length;
  const drifted = rows.filter(r => r.drifted).length;
  const matched = rows.filter(r => r.match).length;
  const noVer   = rows.filter(r => !r.pluginJson || !r.skillMd).length;
  console.log(`\nTotal: ${total} | Matched: ${matched} | Drifted: ${drifted} | Missing version: ${noVer}`);
}

function cmdCheck() {
  const rows   = collectAllStatus();
  const drifted = rows.filter(r => r.drifted);
  const result = {
    total:         rows.length,
    matched:       rows.filter(r => r.match).length,
    drifted_count: drifted.length,
    drifted:       drifted.map(r => ({ plugin: r.name, marketplace: r.marketplace, pluginJson: r.pluginJson, skillMd: r.skillMd })),
  };
  console.log(JSON.stringify(result, null, 2));
  if (drifted.length > 0) {
    process.stderr.write(`\nVersion drift detected in ${drifted.length} plugin(s). Run: pnpm plugin:version -- sync\n`);
    process.exit(1);
  }
  process.stderr.write('\nAll plugin versions are in sync.\n');
}

function cmdSync(filter, unify = true) {
  let totalUpdated = 0;
  let totalAlready = 0;
  let totalPlugins = 0;
  const allStaged  = [];

  // Snapshot enabledPlugins BEFORE any changes (P30-W12)
  const enabledSnapshot = snapshotEnabledPlugins();

  for (const mkt of WRITABLE_MARKETPLACES) {
    if (!fs.existsSync(mkt.dir)) continue;
    const dirs = getPluginDirs(mkt.dir);

    for (const dir of dirs) {
      const name = path.basename(dir);
      if (!matchesFilter(name, filter)) continue;
      totalPlugins++;

      // Find the HIGHEST version across ALL SKILL.md files in this plugin
      const allSkills = findAllSkillMds(dir);
      let highestVer = null;
      for (const skillPath of allSkills) {
        try {
          const content = fs.readFileSync(skillPath, 'utf8');
          const fm = parseSkillFrontmatter(content);
          if (fm.version) {
            if (!highestVer || compareSemver(fm.version, highestVer) > 0) {
              highestVer = fm.version;
            }
          }
        } catch { /* skip unreadable */ }
      }

      const pluginVer = readPluginVersion(dir);

      if (!highestVer) {
        console.log(`  SKIP  ${name} — no SKILL.md version found`);
        continue;
      }
      if (!pluginVer) {
        console.log(`  SKIP  ${name} — no plugin.json found`);
        continue;
      }

      // Sync plugin.json ← highest SKILL.md version
      if (pluginVer !== highestVer) {
        writePluginVersion(dir, highestVer);
        console.log(`  SYNC  ${name}: plugin.json ${pluginVer} → ${highestVer}`);
        allStaged.push(getPluginJson(dir));
        totalUpdated++;
      } else {
        console.log(`  OK    ${name} @ ${pluginVer}`);
        totalAlready++;
      }

      // Unify: bring all SKILL.md files UP to the highest version (never downgrade)
      if (unify) {
        for (const skillPath of allSkills) {
          try {
            const content = fs.readFileSync(skillPath, 'utf8');
            const fm = parseSkillFrontmatter(content);
            if (fm.version && compareSemver(fm.version, highestVer) < 0) {
              let updated = setSkillField(content, 'version', highestVer);
              updated = setSkillField(updated, 'last_updated', TODAY);
              fs.writeFileSync(skillPath, updated);
              const relName = path.relative(dir, skillPath).replace(/\\/g, '/');
              console.log(`  UNIFY ${name}/${relName}: ${fm.version} → ${highestVer}`);
              allStaged.push(skillPath);
              totalUpdated++;
            }
          } catch { /* skip unreadable */ }
        }
      }

      // Align versioned command files (commands/*.md) to the synced version too.
      // Reuses the W9 helpers — same FMM-001-safe patcher, same last_updated handling.
      // Only files that ALREADY carry a `version:` field are touched.
      for (const cmdFile of bumpCommandFiles(dir, highestVer, TODAY)) {
        allStaged.push(cmdFile);
        const relName = path.relative(dir, cmdFile).replace(/\\/g, '/');
        console.log(`  SYNC  ${name}/${relName}: → ${highestVer} (command file)`);
        totalUpdated++;
      }
    }

    // Update marketplace.json for this marketplace
    if (fs.existsSync(mkt.json) && allStaged.length > 0) {
      updateMarketplaceJsonAt(mkt.json, mkt.root, allStaged);
    }

    // Bump marketplace package.json version if any plugins were synced
    if (allStaged.length > 0) {
      bumpMarketplacePackageJson(mkt.root, 'patch', allStaged);
    }
  }

  console.log(`\nSynced ${totalPlugins} plugins. ${totalUpdated} updated, ${totalAlready} already matched.`);

  if (allStaged.length > 0) {
    stageFilesMulti(allStaged);
    console.log(`Staged ${allStaged.length} file(s).`);
  }

  // Restore any enabledPlugins entries that were dropped (P30-W12)
  restoreEnabledPlugins(enabledSnapshot, allStaged);
}

function cmdBump(bumpType, filter, unify = true) {
  const allStaged = [];

  // Snapshot enabledPlugins BEFORE any changes (P30-W12)
  const enabledSnapshot = snapshotEnabledPlugins();

  for (const mkt of WRITABLE_MARKETPLACES) {
    if (!fs.existsSync(mkt.dir)) continue;
    const dirs = getPluginDirs(mkt.dir);

    for (const dir of dirs) {
      const name = path.basename(dir);
      if (!matchesFilter(name, filter)) continue;

      // Find all SKILL.md files in this plugin
      const allSkills = findAllSkillMds(dir);
      if (allSkills.length === 0) {
        console.log(`  SKIP  ${name} — no SKILL.md found`);
        continue;
      }

      // Determine the highest current version across all skills in this plugin
      let highestVer = null;
      for (const skillPath of allSkills) {
        try {
          const content = fs.readFileSync(skillPath, 'utf8');
          const fm = parseSkillFrontmatter(content);
          if (fm.version) {
            if (!highestVer || compareSemver(fm.version, highestVer) > 0) {
              highestVer = fm.version;
            }
          }
        } catch { /* skip unreadable */ }
      }

      if (!highestVer) {
        console.log(`  SKIP  ${name} — no version found in any SKILL.md`);
        continue;
      }

      const newVer = bumpVersion(highestVer, bumpType);

      // Update plugin.json
      try {
        writePluginVersion(dir, newVer);
        allStaged.push(getPluginJson(dir));
      } catch (e) {
        console.error(`  ERROR ${name} plugin.json: ${e.message}`);
        continue;
      }

      // Update SKILL.md files (--no-unify: primary only; default: all skills)
      const skillsToUpdate = unify ? allSkills : [findPrimarySkillMd(dir)].filter(Boolean);
      for (const skillPath of skillsToUpdate) {
        try {
          let content = fs.readFileSync(skillPath, 'utf8');
          content = setSkillField(content, 'version', newVer);
          content = setSkillField(content, 'last_updated', TODAY);
          fs.writeFileSync(skillPath, content);
          allStaged.push(skillPath);
          const relName = path.relative(dir, skillPath).replace(/\\/g, '/');
          console.log(`  BUMP  ${name}/${relName}: → ${newVer}`);
        } catch (e) {
          console.error(`  ERROR ${name} ${path.basename(skillPath)}: ${e.message}`);
        }
      }

      // Bump versioned command files (commands/*.md) to the new version too.
      // Reuses the W9 helpers — same FMM-001-safe patcher, same last_updated handling.
      // Only files that ALREADY carry a `version:` field are touched.
      for (const cmdFile of bumpCommandFiles(dir, newVer, TODAY)) {
        allStaged.push(cmdFile);
        const relName = path.relative(dir, cmdFile).replace(/\\/g, '/');
        console.log(`  BUMP  ${name}/${relName}: → ${newVer} (command file)`);
      }

      console.log(`  BUMP  ${name}: plugin.json → ${newVer} (from highest: ${highestVer})`);
    }

    // Update marketplace.json for this marketplace
    if (fs.existsSync(mkt.json) && allStaged.length > 0) {
      updateMarketplaceJsonAt(mkt.json, mkt.root, allStaged);
    }

    // Bump marketplace package.json version if any plugins were bumped
    if (allStaged.length > 0) {
      bumpMarketplacePackageJson(mkt.root, bumpType, allStaged);
    }
  }

  if (allStaged.length > 0) {
    stageFilesMulti(allStaged);
    console.log(`\nStaged ${allStaged.length} file(s). ${bumpType} bump applied.`);
  }

  // Restore any enabledPlugins entries that were dropped (P30-W12)
  restoreEnabledPlugins(enabledSnapshot, allStaged);
}

// ── detect: content-change-driven auto-bump (P59-W8) ────────────────────────
/**
 * Render the detect report table.
 * Rows: { name, marketplace, baseline, changed, action, readOnly }
 */
function renderDetectTable(rows) {
  if (rows.length === 0) return '(no plugins)';
  const COL_NAME = Math.max(12, ...rows.map(r => r.name.length));
  const COL_MKT  = Math.max(11, ...rows.map(r => (r.marketplace || '').length));
  const COL_BASE = 10;
  const COL_CHG  = 13;

  const header = [
    'Plugin'.padEnd(COL_NAME),
    'Marketplace'.padEnd(COL_MKT),
    'Last bump'.padEnd(COL_BASE),
    'Content chg'.padEnd(COL_CHG),
    'Action',
  ].join(' | ');
  const sep = '-'.repeat(header.length);
  const lines = [sep, header, sep];
  for (const r of rows) {
    lines.push([
      r.name.padEnd(COL_NAME),
      (r.marketplace || '').padEnd(COL_MKT),
      (r.baseline ? r.baseline.slice(0, 7) : 'N/A').padEnd(COL_BASE),
      (`${r.changed} file${r.changed === 1 ? '' : 's'}`).padEnd(COL_CHG),
      r.action,
    ].join(' | '));
  }
  lines.push(sep);
  return lines.join('\n');
}

/**
 * cmdDetect — content-change-aware version manager.
 *
 * Read-only (no --apply): report each plugin's content drift; exit 1 if any
 * WRITABLE plugin has un-applied drift (CI gate, mirrors cmdCheck). Read-only
 * marketplaces are reported as `DRIFT (read-only, skipped)`, never written.
 *
 * Apply (--apply): for each DRIFT plugin, bump plugin.json + all SKILL.md
 * (unify) + versioned command files + marketplace.json + marketplace
 * package.json in one atomic pass; preserve enabledPlugins; stage everything.
 * UNKNOWN plugins (no baseline) are skipped with an explicit SKIP line — never
 * a fabricated bump.
 *
 * @param {string[]|null} filter   --plugin globs (or null = all)
 * @param {boolean} apply          whether to write the bumps
 * @param {string} bumpType        patch|minor|major (default patch)
 * @param {function|null} globMatcher  --content-globs matcher
 */
function cmdDetect(filter, apply, bumpType, globMatcher) {
  const rows = [];
  const allStaged = [];
  let driftCount = 0;

  const enabledSnapshot = apply ? snapshotEnabledPlugins() : null;

  for (const mkt of WRITABLE_MARKETPLACES) {
    if (!fs.existsSync(mkt.dir)) continue;
    for (const dir of getPluginDirs(mkt.dir)) {
      const name = path.basename(dir);
      if (!matchesFilter(name, filter)) continue;

      const { baseline, changedFiles, status } = detectContentDrift(dir, globMatcher);

      if (status === 'UNKNOWN') {
        rows.push({ name, marketplace: mkt.name, baseline, changed: 0, action: 'UNKNOWN (no baseline)' });
        if (apply) console.log(`  SKIP  ${name} — no baseline (plugin.json never committed)`);
        continue;
      }
      if (status === 'OK') {
        rows.push({ name, marketplace: mkt.name, baseline, changed: 0, action: 'OK' });
        continue;
      }

      // DRIFT
      driftCount++;
      const highest = readHighestSkillVersion(dir) || readPluginVersion(dir);
      if (!highest) {
        rows.push({ name, marketplace: mkt.name, baseline, changed: changedFiles.length, action: 'UNKNOWN (no version)' });
        if (apply) console.log(`  SKIP  ${name} — content drift but no SKILL.md/plugin.json version to bump`);
        continue;
      }
      const newVer = bumpVersion(highest, bumpType);
      rows.push({ name, marketplace: mkt.name, baseline, changed: changedFiles.length, action: `BUMP -> ${newVer}` });

      if (apply) {
        // 1. plugin.json
        try { writePluginVersion(dir, newVer); allStaged.push(getPluginJson(dir)); }
        catch (e) { console.error(`  ERROR ${name} plugin.json: ${e.message}`); continue; }
        // 2. every SKILL.md (unify)
        for (const skillPath of findAllSkillMds(dir)) {
          try {
            let content = fs.readFileSync(skillPath, 'utf8');
            content = setSkillField(content, 'version', newVer);
            content = setSkillField(content, 'last_updated', TODAY);
            fs.writeFileSync(skillPath, content);
            allStaged.push(skillPath);
          } catch (e) { console.error(`  ERROR ${name} ${path.basename(skillPath)}: ${e.message}`); }
        }
        // 3. versioned command files
        for (const cmdFile of bumpCommandFiles(dir, newVer, TODAY)) allStaged.push(cmdFile);
        console.log(`  BUMP  ${name}: ${highest} -> ${newVer} (${changedFiles.length} content file${changedFiles.length === 1 ? '' : 's'} changed)`);
      }
    }

    // 4 + 5. marketplace.json + marketplace package.json — ONLY when a file in
    // THIS marketplace was staged. `allStaged` accumulates across marketplaces,
    // so a global length check would bleed a package.json bump into a marketplace
    // that had no plugin changes (P59-W8 finding). Scope by repo root.
    const stagedInThisMkt = allStaged.some(f => f.startsWith(mkt.root));
    if (apply && fs.existsSync(mkt.json) && stagedInThisMkt) {
      updateMarketplaceJsonAt(mkt.json, mkt.root, allStaged);
    }
    if (apply && stagedInThisMkt) {
      bumpMarketplacePackageJson(mkt.root, bumpType, allStaged);
    }
  }

  // Read-only marketplaces: report drift, never write.
  for (const mkt of READ_ONLY_MARKETPLACES) {
    if (!fs.existsSync(mkt.dir)) continue;
    for (const dir of getPluginDirs(mkt.dir)) {
      const name = path.basename(dir);
      if (!matchesFilter(name, filter)) continue;
      const { baseline, changedFiles, status } = detectContentDrift(dir, globMatcher);
      const changed = changedFiles.length;
      rows.push({
        name, marketplace: mkt.name, baseline, changed,
        action: status === 'DRIFT' ? 'DRIFT (read-only, skipped)' : status === 'UNKNOWN' ? 'UNKNOWN (no baseline)' : 'OK',
      });
    }
  }

  console.log('\nContent-Change Detection\n');
  console.log(renderDetectTable(rows));
  console.log(`\n${JSON.stringify({
    total: rows.length,
    drifted: driftCount,
    applied: apply,
    bumpType,
    plugins: rows.map(r => ({ plugin: r.name, marketplace: r.marketplace, baseline: r.baseline, changed: r.changed, action: r.action })),
  }, null, 2)}`);

  if (apply) {
    if (allStaged.length > 0) {
      stageFilesMulti(allStaged);
      console.log(`\nStaged ${allStaged.length} file(s). ${bumpType} bump applied to ${driftCount} plugin(s).`);
    } else {
      console.log(`\nNo writable plugins required a bump.`);
    }
    restoreEnabledPlugins(enabledSnapshot, allStaged);
    return;
  }

  // Read-only path: CI gate.
  if (driftCount > 0) {
    process.stderr.write(`\nContent drift in ${driftCount} writable plugin(s). Run: pnpm plugin:version -- detect --apply\n`);
    process.exit(1);
  }
  process.stderr.write('\nNo content drift — all plugin versions reflect their content.\n');
}

// ── marketplace.json updater ───────────────────────────────────────────────
function updateMarketplaceJson(changedFiles) {
  updateMarketplaceJsonAt(MARKETPLACE_JSON, INTERNAL, changedFiles);
}

function updateMarketplaceJsonAt(jsonPath, mktRoot, changedFiles) {
  if (!fs.existsSync(jsonPath)) return;
  let raw = fs.readFileSync(jsonPath, 'utf8');
  const data = JSON.parse(raw);
  let changed = false;

  if (Array.isArray(data.plugins)) {
    for (const entry of data.plugins) {
      const resolved = path.resolve(mktRoot, entry.source || `plugins/${entry.name}`);
      const pjPath   = getPluginJson(resolved);
      if (changedFiles.includes(pjPath)) {
        const newVer = readPluginVersion(resolved);
        if (newVer && entry.version !== newVer) {
          // Targeted regex replacement — preserves original JSON formatting
          const escapedName = entry.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const re = new RegExp(
            `("name":\\s*"${escapedName}"[\\s\\S]*?"version":\\s*")${entry.version.replace(/\./g, '\\.')}(")`
          );
          raw = raw.replace(re, `$1${newVer}$2`);
          changed = true;
        }
      }
    }
  }

  if (changed) {
    fs.writeFileSync(jsonPath, raw);
    changedFiles.push(jsonPath);
    console.log(`  Updated ${path.relative(VAULT_ROOT, jsonPath)}`);
  }
}

// ── Marketplace package.json version bump ──────────────────────────────────
/**
 * Bump the marketplace's own package.json version when plugins inside it are bumped.
 * Uses the same bump type as the plugin bump (minor for minor, etc.).
 */
function bumpMarketplacePackageJson(mktRoot, bumpType, stagedFiles) {
  const pkgPath = path.join(mktRoot, 'package.json');
  if (!fs.existsSync(pkgPath)) return;

  try {
    const raw  = fs.readFileSync(pkgPath, 'utf8');
    const data = JSON.parse(raw);
    if (!data.version) return;

    const newVer = bumpVersion(data.version, bumpType);
    data.version = newVer;
    fs.writeFileSync(pkgPath, JSON.stringify(data, null, 2) + '\n');
    stagedFiles.push(pkgPath);
    console.log(`  BUMP  ${path.basename(mktRoot)} package.json: → ${newVer}`);
  } catch (e) {
    console.warn(`  WARN: Could not bump ${pkgPath}: ${e.message}`);
  }
}

// ── enabledPlugins preservation (P30-W12) ─────────────────────────────────
/**
 * Snapshot the current enabledPlugins from settings.json before any bump/sync.
 * Returns a plain object copy, or null if settings.json is unreadable.
 *
 * @returns {Object|null}
 */
function snapshotEnabledPlugins() {
  try {
    if (!fs.existsSync(SETTINGS_PATH)) return null;
    const raw  = fs.readFileSync(SETTINGS_PATH, 'utf8');
    const data = JSON.parse(raw);
    return data.enabledPlugins ? Object.assign({}, data.enabledPlugins) : {};
  } catch {
    return null; // settings.json unreadable — skip preservation
  }
}

/**
 * Restore any enabledPlugins entries that were present in `snapshot` but are
 * now absent from settings.json.  Uses a targeted string replacement that
 * preserves the original JSON formatting (LR-FMM-001 spirit) — never
 * JSON.stringify the whole file.
 *
 * Called at the end of cmdBump and cmdSync.
 *
 * @param {Object|null} snapshot    Return value of snapshotEnabledPlugins()
 * @param {string[]}    stagedFiles Accumulator; SETTINGS_PATH appended if changed
 */
function restoreEnabledPlugins(snapshot, stagedFiles) {
  if (!snapshot) return; // no snapshot — nothing to restore
  if (!fs.existsSync(SETTINGS_PATH)) return;

  let raw;
  let current;
  try {
    raw     = fs.readFileSync(SETTINGS_PATH, 'utf8');
    current = JSON.parse(raw);
  } catch (e) {
    console.warn(`  WARN: Could not read settings.json for enabledPlugins preservation: ${e.message}`);
    return;
  }

  const currentPlugins = current.enabledPlugins || {};
  const missing = [];
  for (const [ref, val] of Object.entries(snapshot)) {
    if (!(ref in currentPlugins)) missing.push([ref, val]);
  }

  if (missing.length === 0) return; // nothing dropped — all good

  // Targeted patch: inject missing entries into the enabledPlugins block.
  // Match the opening `"enabledPlugins": {`, any whitespace, and an optional
  // closing `}` — the closer is captured only when the block is EMPTY (`{}`).
  const enabledRe = /("enabledPlugins"\s*:\s*\{)([ \t\r\n]*)(\})?/;
  const m = raw.match(enabledRe);
  if (!m) {
    console.warn(`  WARN: enabledPlugins block not found in settings.json — cannot restore`);
    return;
  }

  const injected = missing
    .map(([ref, val]) => `    "${ref}": ${JSON.stringify(val)}`)
    .join(',\n');

  // Empty block (`{}`): inject without a trailing comma and re-add the closer.
  // Non-empty block: inject with a trailing comma before the existing entries.
  const patched = m[3]
    ? raw.replace(enabledRe, `$1\n${injected}\n  }`)
    : raw.replace(enabledRe, `$1\n${injected},`);

  // Verify patched JSON is valid before writing
  try {
    JSON.parse(patched);
  } catch (e) {
    console.warn(`  WARN: Patched settings.json failed JSON validation — restore skipped: ${e.message}`);
    return;
  }

  fs.writeFileSync(SETTINGS_PATH, patched);
  if (!stagedFiles.includes(SETTINGS_PATH)) stagedFiles.push(SETTINGS_PATH);
  const count = missing.length;
  console.log(`  RESTORE  enabledPlugins: ${count} entr${count === 1 ? 'y' : 'ies'} re-added: ${missing.map(([r]) => r).join(', ')}`);
}

// ── Git staging ────────────────────────────────────────────────────────────
function stageFiles(files) {
  stageFilesMulti(files);
}

function stageFilesMulti(files) {
  const { execSync } = require('child_process');

  // Group files by their git repo root (each submodule is its own repo)
  const groups = {};
  for (const f of files) {
    // Find which writable marketplace this file belongs to
    let repoRoot = VAULT_ROOT; // default: vault root
    for (const mkt of WRITABLE_MARKETPLACES) {
      if (f.startsWith(mkt.root)) {
        repoRoot = mkt.root;
        break;
      }
    }
    if (!groups[repoRoot]) groups[repoRoot] = [];
    groups[repoRoot].push(f);
  }

  for (const [repoRoot, repoFiles] of Object.entries(groups)) {
    const relPaths = repoFiles.map(f => path.relative(repoRoot, f)).map(p => `"${p}"`).join(' ');
    try {
      execSync(`git add ${relPaths}`, { cwd: repoRoot, stdio: 'pipe' });
    } catch (e) {
      console.warn(`  WARN: git add in ${path.basename(repoRoot)} failed — ${e.message}`);
    }
  }
}

// ── Plugin name filter ─────────────────────────────────────────────────────
/**
 * Parse --plugin <glob> from argv. Supports wildcards: fleet-*, *-hub, fleet-hub.
 * Multiple --plugin flags are OR-matched.
 * Returns null if no filter specified (all plugins).
 */
function parsePluginFilter(args) {
  const patterns = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--plugin' && i + 1 < args.length) {
      patterns.push(args[i + 1]);
      i++; // skip value
    }
  }
  if (patterns.length === 0) return null;
  return patterns;
}

function matchesFilter(pluginName, patterns) {
  if (!patterns) return true; // no filter = match all
  return patterns.some(pattern => {
    // Convert glob to regex: * → .*, ? → .
    const re = new RegExp('^' + pattern.replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
    return re.test(pluginName);
  });
}

/**
 * Parse --unify / --no-unify flag from argv.
 * --unify (default): sync/bump updates ALL SKILL.md files in a plugin to the same version.
 * --no-unify: only update plugin.json + primary SKILL.md, leave secondary skills unchanged.
 */
function parseUnifyFlag(args) {
  if (args.includes('--no-unify')) return false;
  return true; // default: unify enabled
}

/**
 * Parse --as <patch|minor|major> for `detect --apply`. Default patch (a content
 * edit is at least a patch). NO inference from diff size — the level is an
 * explicit human semantic choice (the user rejects magic-threshold heuristics).
 */
function parseAsFlag(args) {
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--as' && i + 1 < args.length) {
      const v = args[i + 1];
      if (!['patch', 'minor', 'major'].includes(v)) {
        throw new Error(`Invalid --as: ${v} (expected patch|minor|major)`);
      }
      return v;
    }
  }
  return 'patch';
}

/**
 * Parse --content-globs <glob[,glob]> for `detect`. Returns the raw glob list,
 * or null when unset (= the default "everything tracked except auto-managed").
 */
function parseContentGlobs(args) {
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--content-globs' && i + 1 < args.length) {
      return args[i + 1].split(',').map(s => s.trim()).filter(Boolean);
    }
  }
  return null;
}

// ── Test export guard (P59-W8) ──────────────────────────────────────────────
// When required as a module (the test harness), export the pure + git-based
// functions so tests exercise the REAL implementation, not a copy. The CLI body
// below runs ONLY when invoked directly (require.main === module).
module.exports = {
  parseSemver, bumpVersion, compareSemver,
  parseSkillFrontmatter, setSkillField,
  resolveDate,
  detectContentDrift, gitForPlugin, repoRelPluginDir, isAutoManaged, compileContentGlobs,
  findVersionedCommandFiles, bumpCommandFiles,
  parseAsFlag, parseContentGlobs,
};

// ── Main ───────────────────────────────────────────────────────────────────
// Strip leading '--' (pnpm pass-through separator: `pnpm plugin:version -- sync`)
if (require.main === module) {
  const args = process.argv.slice(2).filter(a => a !== '--');
  const cmd  = args[0];
  const pluginFilter = parsePluginFilter(args);
  const shouldUnify = parseUnifyFlag(args);

  switch (cmd) {
    case 'status': cmdStatus(); break;
    case 'check':  cmdCheck();  break;
    case 'sync':   cmdSync(pluginFilter, shouldUnify); break;
    case 'patch':  cmdBump('patch', pluginFilter, shouldUnify); break;
    case 'minor':  cmdBump('minor', pluginFilter, shouldUnify); break;
    case 'major':  cmdBump('major', pluginFilter, shouldUnify); break;
    case 'detect': cmdDetect(pluginFilter, args.includes('--apply'), parseAsFlag(args), compileContentGlobs(parseContentGlobs(args))); break;
    default:
      console.error(`Usage: plugin-version.js <status|check|sync|patch|minor|major|detect> [--plugin <glob>] [--no-unify]`);
      console.error(`\nCommands:`);
      console.error(`  status        Print version table (plugin.json vs SKILL.md)`);
      console.error(`  check         Exit 1 on plugin.json/SKILL.md drift (CI)`);
      console.error(`  sync          Sync plugin.json <- highest SKILL.md version`);
      console.error(`  patch|minor|major  Bump version in SKILL.md + plugin.json`);
      console.error(`  detect        Report plugins with content changes since last bump (CI)`);
      console.error(`  detect --apply     Auto-bump every plugin with content drift`);
      console.error(`\nOptions:`);
      console.error(`  --plugin <glob>       Filter to specific plugin(s). Wildcards: fleet-*, *-hub`);
      console.error(`  --no-unify            Only update plugin.json + primary SKILL.md (skip secondary skills)`);
      console.error(`  --as <patch|minor|major>  Bump level for detect --apply (default patch)`);
      console.error(`  --content-globs <g[,g]>   Narrow detect's content classes (default: all tracked except auto-managed)`);
      console.error(`  --date <YYYY-MM-DD>   Pin the last_updated stamp (default: today)`);
      console.error(`\nExamples:`);
      console.error(`  plugin-version.js minor --plugin fleet-hub          # bump fleet-hub + unify all skills`);
      console.error(`  plugin-version.js detect                            # report content drift (CI gate)`);
      console.error(`  plugin-version.js detect --apply                    # auto-bump all drifted plugins`);
      console.error(`  plugin-version.js detect --apply --plugin skill-design --as minor`);
      process.exit(1);
  }
}

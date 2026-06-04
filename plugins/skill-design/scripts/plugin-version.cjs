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

const TODAY = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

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

// ── Main ───────────────────────────────────────────────────────────────────
// Strip leading '--' (pnpm pass-through separator: `pnpm plugin:version -- sync`)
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
  default:
    console.error(`Usage: plugin-version.js <status|check|sync|patch|minor|major> [--plugin <glob>] [--no-unify]`);
    console.error(`\nOptions:`);
    console.error(`  --plugin <glob>  Filter to specific plugin(s). Wildcards: fleet-*, *-hub`);
    console.error(`  --no-unify       Only update plugin.json + primary SKILL.md (skip secondary skills)`);
    console.error(`\nExamples:`);
    console.error(`  plugin-version.js minor --plugin fleet-hub          # bump fleet-hub + unify all skills`);
    console.error(`  plugin-version.js minor --plugin fleet-hub --no-unify  # bump primary only`);
    console.error(`  plugin-version.js sync --plugin "dashboard-*"      # sync + unify all dashboard plugins`);
    process.exit(1);
}

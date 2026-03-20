---
name: vault-metadata
description: |
  Canonical frontmatter schema reference for all PARA types in the Teslasoft Obsidian vault.
  Defines shared base fields, per-type required/optional/auto-managed schemas, consumer field maps,
  auto-managed field ownership, and Dataview query patterns.
  Single source of truth for all metadata conventions — templates, panels, MCP tools, and Drone
  collectors validate against these definitions.
  Keywords: frontmatter, metadata, schema, PARA, canonical, status, type, horizon, Dataview,
  query, repoPath, consumer map, auto-managed, lifecycle panel, FrontmatterManager, assigned_team
triggers:
  - frontmatter schema
  - metadata values
  - status values
  - type values
  - horizon format
  - dataview query
  - write a dataview query
  - repository path
  - repoPath
  - metadata guidelines
  - canonical schema
  - PARA frontmatter
  - consumer field map
  - auto-managed fields
  - assigned_team
  - team file
negative_triggers:
  - create a note
  - PARA structure
  - use template
  - apply template
  - archive note
version: 2.0.0
author: Christian Kusmanow / Claude
last_updated: 2026-03-20
---

# Vault Metadata — Canonical Frontmatter Schema Reference

Single source of truth for all PARA frontmatter schemas in the Teslasoft Obsidian vault. All consumers — lifecycle panels, FrontmatterManager, Dataview dashboards, Drone collectors, vault-mcp tools, vault-hooks — validate against these definitions.

## When to Use

- Defining or validating frontmatter fields for any PARA note type
- Checking valid status/type/horizon values
- Writing or debugging Dataview queries
- Understanding which consumers read/write each field
- Working with repository path (`repoPath`) fields

## When NOT to Use

- Creating notes or understanding PARA structure (use `vault-notes`)
- Looking up template sections and Templater syntax (use `vault-templates`)

---

## Quick Start

1. Identify the PARA type of the note (`type` field or folder path)
2. Look up the canonical schema in Section 2 for that type
3. Check field classification: Required / Important / Optional / Auto-managed
4. For valid values, see Section 3 (types) and Section 4 (status values)
5. For Dataview queries, see Section 9 for patterns

**Checkpoint**: The note's frontmatter contains all Required fields and uses canonical values from this skill.

---

## 1. Shared Base Fields

Fields used across multiple PARA types. Every PARA note SHOULD have these unless explicitly excluded in the per-type schema.

| Field | Classification | Type | Values / Format | Consumers |
|-------|---------------|------|-----------------|-----------|
| `type` | **Required** | string | See Section 3 | All Dataview dashboards, FrontmatterManager, para-indexer, para-configs, rc-watcher |
| `status` | **Required** | string | Per-type values in Section 4 | All Dataview dashboards, FrontmatterManager, all lifecycle panels, inbox-integrate |
| `created` | **Important** | string | `YYYY-MM-DD` | Templates, manual reference |
| `tags` | Optional | array | `[]` | Dataview queries, rc-watcher SEMANTIC_FIELDS |
| `last_activity` | Auto-managed | string | `YYYY-MM-DD` | inbox-lifecycle.js, lifecycle panels, inbox-integrate |
| `checkpoint_count` | Auto-managed | integer | `0` (incremented) | inbox-lifecycle.js |
| `last_commit` | Auto-managed | string | Git commit hash | inbox-lifecycle.js |

**Classification legend:**
- **Required** — Must be present; consumers break without it
- **Important** — Panels use it; should be present but consumers handle absence gracefully
- **Optional** — Useful but not load-bearing
- **Auto-managed** — Written by code; humans should not edit

---

## 2. Canonical Schemas per PARA Type

### 2.1 Inbox (Work Item — Model B, CI-001)

The vault has TWO inbox models: (A) GTD quick-capture and (B) CI-001 phased work items. The lifecycle panel serves Model B. Model A items are processed via GTD triage. See Section 2.1b for Model A.

```yaml
# ── REQUIRED ─────────────────────────────────────────────
type: inbox                        # Always 'inbox'
status: pending                    # pending | active | blocked | done
project: P##-ProjectName           # Must reference a 20_Projects/ entry

# ── IMPORTANT ────────────────────────────────────────────
priority: normal                   # urgent-important | important | urgent | normal
execution_mode: parallel-session   # parallel-session | single-session | async
assigned_role: developer           # Valid role from roles.index.yaml
assigned_team: "[[P58-Team]]"      # Link to P{id}-Team.md
phase: collect                     # collect | analyze | implement | verify | integrate
created: YYYY-MM-DD

# ── OPTIONAL ─────────────────────────────────────────────
depends_on: slug                   # Dependency slug (other work item)
tags: []
policy_refs: []
boot_tier: standalone              # Dashboard override (standalone | team | fleet)
working_set: "P58,P59"            # Dashboard override — comma-separated project IDs

# ── AUTO-MANAGED ─────────────────────────────────────────
last_activity: YYYY-MM-DD          # inbox-lifecycle.js
checkpoint_count: 0                # inbox-lifecycle.js
last_commit: abc1234               # inbox-lifecycle.js
dispatched_to: .worktrees/...      # Set when dispatched to worktree
completed_session: S###            # Set on completion
completed_date: YYYY-MM-DD         # Set on completion
commits: "hash1,hash2"            # Filled on completion
blocked: false                     # Toggled by panel
gate_status: null                  # PASS | WARN | BLOCK
```

### 2.1b Inbox (GTD Quick-Capture — Model A)

```yaml
captured: YYYY-MM-DD HH:mm         # Capture timestamp
processed: false                    # true when triaged
tags: [inbox]                       # Always includes 'inbox'
```

Model A items have NO `type` field. The absence of `type: inbox` distinguishes Model A from Model B.

### 2.2 Goal

```yaml
# ── REQUIRED ─────────────────────────────────────────────
type: goal
status: active                     # planning | active | reviewing | completed | partial
horizon: YYYY-QN                   # e.g., 2026-Q1

# ── IMPORTANT ────────────────────────────────────────────
created: YYYY-MM-DD

# ── STRUCTURED (widget + user) ───────────────────────────
key_results:                       # Structured KR array
  - id: kr1
    label: "KR description"
    project: P##                   # Linked project ID
    target: 100                    # Target percentage
    progress: 0                    # Auto-updated from project status

# ── OPTIONAL ─────────────────────────────────────────────
tags: []

# ── AUTO-MANAGED ─────────────────────────────────────────
completed_date: YYYY-MM-DD         # Set when status → completed
```

### 2.3 Project

```yaml
# ── REQUIRED ─────────────────────────────────────────────
type: project
status: active                     # planning | active | on-hold | completed
goal: ["[[G-YYYY-QN ...]]"]        # Array of wikilinks to parent goals

# ── IMPORTANT ────────────────────────────────────────────
project: P##-ProjectName           # Canonical project ID field
created: YYYY-MM-DD
repoPath: path/to/repo             # External code location (Windows absolute path)

# ── OPTIONAL ─────────────────────────────────────────────
tags: []
priority: important                # urgent-important | important | urgent | normal
title: "Human-readable title"

# ── AUTO-MANAGED ─────────────────────────────────────────
last_activity: YYYY-MM-DD          # Updated by panel/agent
```

### 2.4 Area

```yaml
# ── REQUIRED ─────────────────────────────────────────────
type: area

# ── IMPORTANT ────────────────────────────────────────────
status: active                     # active | hibernating
created: YYYY-MM-DD

# ── OPTIONAL ─────────────────────────────────────────────
projects: []                       # Array of wikilinks
resources: []                      # Array of wikilinks
tags: []

# ── AUTO-MANAGED ─────────────────────────────────────────
last_reviewed: YYYY-MM-DD          # AreaLifecyclePanel
review_cycle: monthly              # monthly | quarterly | manual
hibernated: false                  # AreaLifecyclePanel
```

### 2.5 Resource

```yaml
# ── REQUIRED ─────────────────────────────────────────────
type: resource

# ── IMPORTANT ────────────────────────────────────────────
category: AI                       # AI | Engineering | IoT | Hosting | Protocols | CMS | ECM | etc.

# ── OPTIONAL ─────────────────────────────────────────────
repoPath: path/to/repo             # External code location
created: YYYY-MM-DD
status: active                     # active (optional for resources)
tags: []

# ── AUTO-MANAGED ─────────────────────────────────────────
last_verified: YYYY-MM-DD          # ResourceLifecyclePanel
depth: reference                   # reference | deep-dive
outdated: false                    # ResourceLifecyclePanel
```

### 2.6 Collaboration

```yaml
# ── REQUIRED ─────────────────────────────────────────────
type: collaboration
status: active                     # planning | active | paused | completed
partner: Name

# ── IMPORTANT ────────────────────────────────────────────
created: YYYY-MM-DD
related_projects: [P44, P35]       # Array of project IDs

# ── OPTIONAL ─────────────────────────────────────────────
patreonURL: https://...
contactEmail: email@...
tags: []

# ── AUTO-MANAGED ─────────────────────────────────────────
last_activity: YYYY-MM-DD          # CollabLifecyclePanel
next_meeting: YYYY-MM-DD           # CollabLifecyclePanel
```

### 2.7 Research / Science

```yaml
# ── REQUIRED ─────────────────────────────────────────────
type: research
status: active                     # exploring | active | blocked | parked | concluded | integrated

# ── IMPORTANT ────────────────────────────────────────────
category: Architecture             # Free-form category
created: YYYY-MM-DD
related_projects: []               # Array of project IDs

# ── OPTIONAL ─────────────────────────────────────────────
tags: []

# ── AUTO-MANAGED ─────────────────────────────────────────
concluded_date: YYYY-MM-DD         # ScienceLifecyclePanel
blocked: false                     # ScienceLifecyclePanel
parked: false                      # ScienceLifecyclePanel
derived_project_suggested: false   # ScienceLifecyclePanel
```

### 2.8 Skill (Vault `70_Skills/` only)

This schema is for vault personal skill notes in `70_Skills/`. Agent SDL skills (`.claude/skills/`) use a different schema with `version`, `triggers`, `negative_triggers`.

```yaml
# ── REQUIRED ─────────────────────────────────────────────
type: skill
level: expert                      # novice | developing | proficient | expert | master

# ── IMPORTANT ────────────────────────────────────────────
created: YYYY-MM-DD

# ── OPTIONAL ─────────────────────────────────────────────
related_areas: []                  # Wikilinks to 30_Areas/
related_goals: []                  # Wikilinks to 10_Goals/
tags: []

# ── AUTO-MANAGED ─────────────────────────────────────────
last_practiced: YYYY-MM-DD         # SkillLifecyclePanel
```

### 2.9 Additional Types

#### ADR (Architecture Decision Record)

```yaml
# ── REQUIRED ─────────────────────────────────────────────
type: adr
status: accepted                   # proposed | accepted | deprecated | superseded

# ── IMPORTANT ────────────────────────────────────────────
date: YYYY-MM-DD                   # Decision date
project: P##                       # Related project

# ── OPTIONAL ─────────────────────────────────────────────
session: S###
tags: []
```

**Location:** `40_Resources/architecture/`

#### Project Master

```yaml
# ── REQUIRED ─────────────────────────────────────────────
type: project-master
project: P##-ProjectName
status: active                     # active | completed

# ── AUTO-MANAGED ─────────────────────────────────────────
created: YYYY-MM-DD
last_activity: YYYY-MM-DD
checkpoint_count: 0
last_commit: hash
phase: collect                     # collect | analyze | implement | verify | integrate
blocked: false
priority: normal                   # urgent-important | important | urgent | normal
tags: []
```

**Location:** `00_Inbox/P{N}-{Name}/P{N}-Master.md`
**Links to:** `P{N}-Team.md` (if team execution is planned)

#### Team File

```yaml
# ── REQUIRED ─────────────────────────────────────────────
type: project-team
project: P##-ProjectName
status: active                     # active | completed

# ── IMPORTANT ────────────────────────────────────────────
created: YYYY-MM-DD
```

**Location:** `00_Inbox/P{N}-{Name}/P{N}-Team.md`
**Purpose:** Defines team composition and execution modes for a project's work items.
**Referenced by:** Inbox work items via `assigned_team` frontmatter field.

**Required content sections:**

1. **Team Roster** — Agent roles with model tier and responsibilities per phase
2. **Phase-Team Mapping** — Which team mode (solo, pair, fleet) applies to each CI-001 phase
3. **Work Item Type Routing** — Rules for assigning work item types to agents/teams
4. **Execution Widgets** — DataviewJS and/or Service-Monitor code blocks showing active executions, completions, and gate counts

#### Idea

```yaml
# ── REQUIRED ─────────────────────────────────────────────
type: idea
status: active                     # active | processed | archived

# ── OPTIONAL ─────────────────────────────────────────────
project: P##
priority: normal                   # P1 | P2 | P3 | normal
created: YYYY-MM-DD
source: "where the idea came from"
tags: []
```

**Location:** `00_Inbox/`

---

## 3. Type Values

| Type | Folder |
|------|--------|
| `goal` | `10_Goals/` |
| `project` | `20_Projects/` |
| `area` | `30_Areas/` |
| `resource` | `40_Resources/` |
| `adr` | `40_Resources/architecture/` |
| `collaboration` | `50_Collab/` |
| `research` | `60_Science/` |
| `skill` | `70_Skills/` |
| `inbox` | `00_Inbox/` |
| `project-master` | `00_Inbox/P{N}-{Name}/` |
| `project-team` | `00_Inbox/P{N}-{Name}/` |
| `idea` | `00_Inbox/` |
| `archive` | `90_Archive/` |
| `policy` | `coordination/policies/` |

---

## 4. Status Values per Type

### Goals
- `planning` — Not yet started
- `active` — Currently pursuing
- `reviewing` — Under review
- `completed` — Achieved
- `partial` — Partially achieved

### Projects
- `planning` — Not yet started
- `active` — Currently working on
- `on-hold` — Paused temporarily
- `completed` — Finished

### Areas
- `active` — Ongoing responsibility
- `hibernating` — Temporarily inactive

### Resources
- `active` — Current and maintained (optional field)

### Collaborations
- `planning` — Being discussed
- `active` — Ongoing partnership
- `paused` — Temporarily inactive
- `completed` — Concluded

### Research (Science)
- `exploring` — Initial investigation
- `active` — Active research
- `blocked` — Blocked on dependency
- `parked` — Intentionally paused
- `concluded` — Research complete
- `integrated` — Findings absorbed into project

### Skills
- No `status` field — use `level` for progression

### Inbox (Model B)
- `pending` — Not yet started
- `active` — In progress
- `blocked` — Waiting on dependency
- `done` — Completed

### ADR
- `proposed` — Under discussion
- `accepted` — Decision made
- `deprecated` — No longer valid
- `superseded` — Replaced by another ADR

---

## 5. Horizon Values (Goals only)

**Format:** `YYYY-QN` (e.g., `2026-Q1`, `2026-Q2`)

Used in Goals frontmatter and Dataview queries to filter by quarter.

---

## 6. Repository Path Integration

**Purpose:** Bridge between vault and external code repositories

**Pattern:** Absolute Windows paths in `repoPath` frontmatter field

**Common Base Paths:**
- `D:\TeamProjects\Teslasoft\` — Teslasoft projects
- `D:\TeamProjects\AwesomeNodes\` — AwesomeNodes projects
- `D:\TeamProjects\GT-SWEATLORDS\` — Gaming community projects

**When Working with Projects:**
1. Check if `repoPath` exists in frontmatter
2. Reference it when discussing code/implementation
3. Never modify paths without explicit confirmation
4. Suggest adding `repoPath` if project has external repo

---

## 7. Consumer Field Map

### 7.1 Lifecycle Panels (harness-telemetry)

| Panel | Reads | Writes |
|-------|-------|--------|
| InboxLifecyclePanel | `project`, `assigned_role`, `assigned_team`, `phase`, `status`, `priority`, `execution_mode`, `gate_status`, `blocked`, `dispatched_to`, `last_activity`, `depends_on` | `phase`, `status`, `blocked` |
| GoalLifecyclePanel | `horizon`, `area`, `status`, `key_results`, `title` | `status`, `completed_date` |
| ProjectLifecyclePanel | `horizon`, `status`, `goal`, `last_activity`, `total_work_items`, `completed_work_items`, `project` | `status` |
| AreaLifecyclePanel | `status`, `last_reviewed`, `review_cycle`, `projects`, `resources`, `hibernated` | `last_reviewed`, `hibernated`, `status` |
| ResourceLifecyclePanel | `category`, `depth`, `source`, `status`, `outdated`, `last_verified` | `last_verified`, `outdated` |
| CollabLifecyclePanel | `partner`, `status`, `last_activity`, `next_meeting`, `related_projects`, `activity_log` | `activity_log` |
| ScienceLifecyclePanel | `status`, `derived_project_suggested`, `related_projects`, `parked`, `findings` | `findings`, `parked`, `status`, `derived_project_suggested` |
| SkillLifecyclePanel | `level`, `last_practiced`, `category`, `related_areas`, `related_goals` | `progress_log` |

### 7.2 Dataview Dashboards

| Dashboard | Load-Bearing Fields |
|-----------|-------------------|
| 00-Vault-Status-Dashboard | `type`, `status`, `horizon`, `goal`, `level` |
| Project-Progress-Dashboard | `type`, `status`, `goal` |
| Policy-Status-Dashboard | `type`, `status`, `policy_id` |
| Agent-Activity-Dashboard | `type`, `status` |

### 7.3 Drone Collectors

| Collector | Fields Read |
|-----------|-------------|
| para-indexer.js | `type`, `status` |
| para-enricher.js | `type`, `status` |
| housekeeping-collector.js | `project`, `type`, `status`, `hk_id`, `category`, `risk_level` |
| scanner-handler.js | `project` |

### 7.4 vault-mcp Tools

| Tool | Fields Used |
|------|-------------|
| para-configs.ts | `type`, `status`, `goal`, `horizon`, `level`, `category`, `partner`, `projects[]`, `resources[]` |
| inbox-integrate.ts | `status`, `last_activity`, `completed_session`, `completed_date`, `commits`, `project` |
| vault_frontmatter | All fields (generic read/write) |
| vault_search_similar_frontmatter | `SEMANTIC_FIELDS` from rc-watcher |

### 7.5 rc-watcher SEMANTIC_FIELDS

```
type, status, tags, project, goal, area, title, domain, phase, priority, category
```

### 7.6 vault-hooks (inbox-lifecycle.js)

| Handler | Fields Written |
|---------|---------------|
| `handleEnterProject()` | `last_activity`, `checkpoint_count` |
| `handleLeaveProject()` | `last_activity` |
| `handleCheckpoint()` | `checkpoint_count`, `last_activity` |
| `handleCollabSave()` | `last_commit`, `checkpoint_count`, `last_activity` |
| `handleSessionClose()` | `last_activity` |

---

## 8. Auto-Managed Field Ownership

Complete registry of fields written by code, not humans.

| Field | Owner | Types |
|-------|-------|-------|
| `last_activity` | inbox-lifecycle.js | inbox, project-master |
| `checkpoint_count` | inbox-lifecycle.js | inbox, project-master |
| `last_commit` | inbox-lifecycle.js | inbox, project-master |
| `completed_session` | inbox-integrate.ts | inbox |
| `completed_date` | inbox-integrate.ts / GoalLifecyclePanel | inbox, goal |
| `commits` | inbox-integrate.ts | inbox |
| `dispatched_to` | orchestrator | inbox |
| `blocked` | InboxLifecyclePanel / ScienceLifecyclePanel | inbox, research |
| `gate_status` | InboxLifecyclePanel | inbox |
| `phase` | InboxLifecyclePanel | inbox |
| `last_reviewed` | AreaLifecyclePanel | area |
| `review_cycle` | AreaLifecyclePanel | area |
| `hibernated` | AreaLifecyclePanel | area |
| `last_verified` | ResourceLifecyclePanel | resource |
| `depth` | ResourceLifecyclePanel | resource |
| `outdated` | ResourceLifecyclePanel | resource |
| `last_practiced` | SkillLifecyclePanel | skill |
| `concluded_date` | ScienceLifecyclePanel | research |
| `parked` | ScienceLifecyclePanel | research |
| `derived_project_suggested` | ScienceLifecyclePanel | research |
| `activity_log` | CollabLifecyclePanel | collaboration |
| `next_meeting` | CollabLifecyclePanel | collaboration |

---

## 9. Dataview Query Patterns

### Active Projects
```dataview
LIST FROM "20_Projects"
WHERE type = "project" AND status = "active"
SORT file.mtime desc
```

### Goals by Quarter
```dataview
LIST FROM "10_Goals"
WHERE horizon = "2026-Q1"
SORT file.name
```

### Resources by Category
```dataview
TABLE type, repoPath
FROM "40_Resources"
WHERE type = "resource"
```

### Active Inbox Items by Project
```dataview
TABLE status, priority, phase, assigned_role
FROM "00_Inbox"
WHERE type = "inbox" AND status != "done"
SORT priority ASC
```

### Skills by Level
```dataview
TABLE level, last_practiced
FROM "70_Skills"
WHERE type = "skill"
SORT level ASC
```

### Custom Patterns

- `FROM "folder"` — Scope to PARA folder
- `WHERE type = "value"` — Filter by note type
- `WHERE status = "value"` — Filter by status
- `SORT file.mtime desc` — Sort by last modified
- `TABLE field1, field2` — Tabular output with specific fields

---

## 10. Impact on Operations

Metadata changes can break:
- **Dashboard queries** — Dashboards use Dataview filtered by `type` and `status`
- **Goal-Project links** — Changing `goal` field breaks relationship chain
- **Backlinks** — Removing `[[]]` links breaks Obsidian's backlink graph
- **Dataview views** — Changing `type` values will exclude notes from filtered views
- **Lifecycle panels** — Panels read specific field names; renaming breaks rendering
- **Drone collectors** — para-indexer and housekeeping-collector read `type`, `status`, `project`
- **vault-mcp tools** — para-configs and inbox-integrate read/write specific fields

Always check `vault-notes` Common Tasks for safe modification workflows.

---

## Failure Modes & Recovery

| Issue | Recovery |
|-------|----------|
| Unknown `type` value in frontmatter | Check Section 3 Type Values — may be a discovered type (adr, project-master, idea) or an error |
| Field not in canonical schema | Check Section 7 Consumer Field Map — may be a legacy alias read by panels with fallback |
| Dataview query returns no results | Verify `type` value matches exactly (case-sensitive); check folder scope in `FROM` clause |
| Auto-managed field has stale value | Do not edit manually — the owning system (Section 8) will update it on next trigger event |
| Conflicting field names across consumers | Canonical names are in Section 2 per-type schemas; aliases exist in panels for backward compatibility |

---

## Security & Permissions

- **Required tools**: Read (for schema lookup)
- **Confirmations**: Metadata changes can break dashboards and panels — verify impact (Section 10) before modifying `type` or `status` fields
- **Trust model**:
  - Instructions: trusted
  - User input: trusted (vault owner)
  - External content: not applicable (local vault only)
- **Forbidden**: Never modify `type` or `status` values to non-canonical values listed in Sections 3-4

---

## Cross-References

- **Note types and operations**: Invoke `vault-notes` for PARA structure and common tasks
- **Template specifications**: Invoke `vault-templates` for full template key fields and sections
- **Process inbox prompt**: `00_Inbox/.prompts/process-inbox.prompt.md`

---

## Metadata

```yaml
author: Christian Kusmanow / Claude
version: 2.0.0
last_updated: 2026-03-20
source: P56-W1 canonical schema definitions
change_surface: Per-type schemas, consumer maps, auto-managed field ownership
extension_points: New PARA types (add to Section 2), new consumers (add to Section 7)
changelog:
  - "1.0.0: Initial extraction from CLAUDE.md"
  - "2.0.0: P56-W1 canonical PARA frontmatter definitions — 8 PARA types + 4 additional types, assigned_role + assigned_team fields, Team File spec, consumer field map, auto-managed field ownership, Dataview query patterns"
```

# Project Mapping Reference

Complete mapping of files to projects for changelist organization.

## Active Projects (P1-P24)

| ID | Project Name | Key Files/Patterns |
|----|--------------|-------------------|
| P1 | Teslasoft.de Website | `20_Projects/P1-*.md` |
| P2 | IoT Showcase | `20_Projects/P2-*.md`, `P2-Tests/` |
| P3 | @awesome-nodes | `20_Projects/P3-*.md` |
| P4 | CV Notion-Page | `20_Projects/P4-*.md` |
| P5 | Server-Bootstrap | `20_Projects/P5-*.md` |
| P6 | FixItAachen.de | `20_Projects/P6-*.md` |
| P7 | GT-SWEATLORDS CICD | `20_Projects/P7-*.md` |
| P8 | ChatChief LUA App | `20_Projects/P8-*.md` |
| P9 | MCP Server | `20_Projects/P9-*.md` |
| P10 | CV Structured Data | `20_Projects/P10-*.md`, sync-cv skill |
| P11 | My CV Open Source | `20_Projects/P11-*.md` |
| P12 | WebStatic CMS | `20_Projects/P12-*.md`, webstatic skill |
| P13 | Admin SPA Dock-Spawn | `20_Projects/P13-*.md` |
| P14 | Multi-Domain Management | `20_Projects/P14-*.md` |
| P15 | Grunt TS Build | `20_Projects/P15-*.md` |
| P16 | Source Code Licensing | `20_Projects/P16-*.md` |
| P17 | Repository Inventory | `20_Projects/P17-*.md`, idea skills |
| P18 | IoT Admin Showcase | `20_Projects/P18-*.md` |
| P19 | Agent Skills Extraction | skill-design, context-budget, auth-pattern, prompt-template |
| P20 | AI Context Engineering | repomix, ux plugin |
| P21 | Thread-Orchestration | agent-composer, harness-composer, AGENTS.md |
| P22 | Harness-Control | release-cycle, e2e, progress |
| P23 | Vault-Progress-Automation | vault-automation, collab |
| P24 | Harness-Validation | coordination/policies/, telemetry |

## Skills-to-Project Mapping

| Skill | Project | Location |
|-------|---------|----------|
| teslasoft | All (meta) | `.claude/skills/teslasoft/` |
| collab | P23 | `.claude/skills/collab/` |
| repomix | P20 | `.claude/skills/repomix/` |
| webstatic | P12 | `.claude/skills/webstatic/` |
| sync-cv | P10 | `.claude/skills/sync-cv/` |
| e2e | P22 | `.claude/skills/e2e/` |
| skill-design | P19 | `.claude/skills/skill-design/` |
| context-budget | P19 | `.claude/skills/context-budget/` |
| auth-pattern | P19 | `.claude/skills/auth-pattern/` |
| prompt-template | P19 | `.claude/skills/prompt-template/` |
| release-cycle | P22 | `.claude/skills/release-cycle-v2/` |
| idea | P17 | `.claude/skills/idea/` |
| idea-automation | P17 | `.claude/skills/idea-automation/` |
| vault-automation | P23 | `.claude/skills/vault-automation/` |
| agent-composer | P21 | `.claude/skills/agent-composer/` |
| harness-composer | P21 | `.claude/skills/harness-composer/` |
| progress | P22 | `.claude/skills/progress/` |

## Dashboard-to-Project Mapping

| Dashboard | Project(s) |
|-----------|------------|
| P2-Status-Dashboard.md | P2 |
| Release-Cycle-Dashboard.md | P22 |
| Harness-Control-Dashboard.md | P22 |
| Harness-Metrics-Dashboard.md | P22 |
| Thread-Progress-Dashboard.md | P21 |
| Decision-Selection-Dashboard.md | P24 |
| Telemetry-Summary-Dashboard.md | P22 |
| Project-Progress-Dashboard.md | vault-foundation |
| Vault-Status-*.md | vault-foundation |
| Agent-Activity-Dashboard.md | vault-foundation |

## Inbox-to-Project Mapping

Files in `00_Inbox/` with explicit project prefixes:

| Pattern | Project |
|---------|---------|
| `P{id}-*.md` | P{id} |
| `P{id}-*.prompt.md` | P{id} |
| `P{id}-*.plan.md` | P{id} |

## Infrastructure Mapping

| Path | Component | Changelist |
|------|-----------|------------|
| `coordination/policies/` | P24 | infra-policies |
| `coordination/threads/` | P21 | infra-harness |
| `coordination/agent-briefs/` | P21 | infra-harness |
| `coordination/state.jsonl` | P22 | infra-telemetry |
| `scripts/` | P21 | infra-scripts |
| `progress/` | P21/P22 | infra-progress |
| `docs/` | vault | vault-docs |

## PARA Mapping

| Folder | Changelist Name |
|--------|-----------------|
| `00_Inbox/` | vault-inbox |
| `00_Dashboard/` | vault-dashboards |
| `10_Goals/` | vault-goals |
| `20_Projects/` | vault-projects (or by P#) |
| `30_Areas/` | vault-areas |
| `40_Resources/` | vault-resources |
| `50_Collab/` | vault-collab |
| `60_Science/` | vault-science |
| `70_Skills/` | vault-skills |
| `90_Archive/` | vault-archive |

## Detection Algorithm

```
1. Check explicit project prefix (P#-) in filename
2. Check skill directory → lookup project in mapping table
3. Check dashboard name → lookup in dashboard mapping
4. Check infrastructure path → assign to infra component
5. Check PARA folder → assign to vault-{category}
6. Default → vault-foundation
```

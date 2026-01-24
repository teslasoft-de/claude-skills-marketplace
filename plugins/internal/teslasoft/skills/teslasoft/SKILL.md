---
name: teslasoft
description: |
  Injects Teslasoft business context, mission, and current priorities into agent memory.
  Use when working on Teslasoft projects, aligning recommendations with company goals,
  or syncing agenda/skills across sessions. Keywords: teslasoft, agenda, portfolio, sync.
triggers:
  - /teslasoft
  - /teslasoft update-agenda
  - /teslasoft update-skills
  - /teslasoft update-plugins
  - /teslasoft update-dashboard
  - teslasoft agenda
  - teslasoft context
negative_triggers:
  - general business questions unrelated to Teslasoft
  - other company contexts
version: 1.8.0
author: Christian Kusmanow / Claude
last_updated: 2026-01-23
---

# Skill: Teslasoft Agenda

Injects the Teslasoft business context, mission, and current priorities into the AI agent's working memory. Supports subcommands for updating the agenda data.

## Source of Truth

**CRITICAL:** The authoritative source for all skills is ALWAYS the Teslasoft Vault:
```
D:\TeamProjects\Teslasoft\Vault\Teslasoft\.claude\skills\
```

**NEVER edit the global copies (C: or WSL) directly.** Always:
1. Edit the Vault source first
2. Then sync outward to global locations

## Trigger

- `/teslasoft` - Inject Teslasoft agenda into context
- `/teslasoft update-agenda` - Update agenda from Teslasoft Vault source files
- `/teslasoft update-skills` - Sync all skills to Windows Global and WSL
- `/teslasoft update-plugins` - Sync all plugins to Windows Global and WSL
- `/teslasoft update-dashboard` - Update dashboard module content from Vault sources

## Arguments

$ARGUMENTS

---

## Command Handling

### If `$ARGUMENTS` contains "update-agenda":

**Execute the update workflow:**

1. Read the source data from the Teslasoft Vault:
   - Goals: `D:\TeamProjects\Teslasoft\Vault\Teslasoft\10_Goals\`
   - Projects: `D:\TeamProjects\Teslasoft\Vault\Teslasoft\20_Projects\`
   - CV Data: `D:\TeamProjects\Teslasoft\Vault\Teslasoft\40_Resources\CV\cv-de.json`

2. Extract current information:
   - Active goals and their key results
   - Active projects with status
   - Technology stack from CV
   - Professional experience updates

3. **Update THIS file** (the Vault source):
   - `D:\TeamProjects\Teslasoft\Vault\Teslasoft\.claude\skills\teslasoft.md`

4. **Copy FROM Vault TO Windows Global:**
   ```bash
   copy "D:\TeamProjects\Teslasoft\Vault\Teslasoft\.claude\skills\teslasoft.md" "C:\Users\Chris\.claude\skills\teslasoft\SKILL.md"
   ```

5. **MANDATORY: Sync to WSL** (run this command):
   ```bash
   wsl -e bash -c "cp '/mnt/c/Users/Chris/.claude/skills/teslasoft/SKILL.md' ~/.claude/skills/teslasoft/SKILL.md"
   ```

6. Report what was updated and confirm sync for all 3 locations.

### If `$ARGUMENTS` contains "update-skills":

**Execute the global skills sync workflow:**

**Source:** This Teslasoft Vault repository (`.claude/skills/*.md`)
**Targets:** Windows Global + WSL Global

1. **Copy all project skills to Windows Global:**
   For each skill file in `.claude/skills/`:
   - `teslasoft.md` → `C:\Users\Chris\.claude\skills\teslasoft\SKILL.md`
   - `webstatic.md` → `C:\Users\Chris\.claude\skills\webstatic\SKILL.md`
   - `repomix.md` → `C:\Users\Chris\.claude\skills\repomix\SKILL.md`
   - `sync-cv.md` → `C:\Users\Chris\.claude\skills\sync-cv\SKILL.md`

2. **MANDATORY: Sync all skills to WSL** (run this command):
   ```bash
   wsl -e bash -c "mkdir -p ~/.claude/skills/teslasoft ~/.claude/skills/webstatic ~/.claude/skills/repomix ~/.claude/skills/sync-cv && \
     cp '/mnt/c/Users/Chris/.claude/skills/teslasoft/SKILL.md' ~/.claude/skills/teslasoft/SKILL.md && \
     cp '/mnt/c/Users/Chris/.claude/skills/webstatic/SKILL.md' ~/.claude/skills/webstatic/SKILL.md && \
     cp '/mnt/c/Users/Chris/.claude/skills/repomix/SKILL.md' ~/.claude/skills/repomix/SKILL.md && \
     cp '/mnt/c/Users/Chris/.claude/skills/sync-cv/SKILL.md' ~/.claude/skills/sync-cv/SKILL.md"
   ```

3. **Report sync results:**
   - List all skills synced
   - Confirm both Windows Global and WSL locations updated
   - Show file counts/paths

**Data Flow:**
```
.claude/skills/*.md (Vault - Source of Truth)
       ↓
C:\Users\Chris\.claude\skills\{name}\SKILL.md (Windows Global)
       ↓
~/.claude/skills/{name}/SKILL.md (WSL Global)
```

### If `$ARGUMENTS` contains "update-plugins":

**Execute the global plugins sync workflow:**

**Source:** This Teslasoft Vault repository (`.claude/plugins/`)
**Targets:** Windows Global + WSL Global

1. **List all plugins in `.claude/plugins/`:**
   - Currently available: `ux` (6 skills: orchestration, research, information-architecture, interaction-design, visual-design, strategy)

2. **Copy all plugins to Windows Global:**
   ```powershell
   xcopy /E /Y /I "D:\TeamProjects\Teslasoft\Vault\Teslasoft\.claude\plugins\ux" "C:\Users\Chris\.claude\plugins\ux\"
   ```

3. **MANDATORY: Sync all plugins to WSL** (run this command):
   ```bash
   wsl -e bash -c "mkdir -p ~/.claude/plugins && cp -r '/mnt/d/TeamProjects/Teslasoft/Vault/Teslasoft/.claude/plugins/ux' ~/.claude/plugins/"
   ```

4. **Report sync results:**
   - List all plugins synced with skill counts
   - Confirm both Windows Global and WSL locations updated
   - Show directory structure

**Data Flow:**
```
.claude/plugins/{name}/ (Vault - Source of Truth)
       ↓
C:\Users\Chris\.claude\plugins\{name}\ (Windows Global)
       ↓
~/.claude/plugins/{name}/ (WSL Global)
```

**Available Plugins:**

| Plugin | Skills | Description |
|--------|--------|-------------|
| `ux` | 6 | UX design: orchestration, research, IA, IxD, visual, strategy |

### If `$ARGUMENTS` contains "update-dashboard":

**Execute the dashboard content update workflow:**

Updates the Dashboard MVC module in the Web Workspace with current data from the Teslasoft Vault.

**Source Files:**
- Goals: `D:\TeamProjects\Teslasoft\Vault\Teslasoft\10_Goals\G-*.md`
- Projects: `D:\TeamProjects\Teslasoft\Vault\Teslasoft\20_Projects\P*.md`
- CV (EN): `D:\TeamProjects\Teslasoft\Vault\Teslasoft\40_Resources\CV\cv-en.json`
- CV (DE): `D:\TeamProjects\Teslasoft\Vault\Teslasoft\40_Resources\CV\cv-de.json`

**Target Files:**
- `D:\TeamProjects\Teslasoft\Web\Workspace\apps\home\src\app\modules\dashboard\model\dashboardItems.ts`
- `D:\TeamProjects\Teslasoft\Web\Workspace\apps\home\src\app\modules\dashboard\model\localized\en.ts`
- `D:\TeamProjects\Teslasoft\Web\Workspace\apps\home\src\app\modules\dashboard\model\localized\de.ts`

**Workflow:**

1. **Read source data from Teslasoft Vault:**
   - Parse active goals and extract key focus areas
   - Parse active projects and extract relevant topics
   - Read CV JSON files for professional expertise and technology stack

2. **Map data to dashboard items:**
   - Identify which dashboard items need content updates
   - Extract descriptions from CV work experience and skills
   - Match project descriptions to dashboard item IDs
   - Preserve existing layout configuration (cols, rows, hero status)

3. **Update dashboard model files:**
   - **`dashboardItems.ts`**: Update item metadata if new topics identified
   - **`localized/en.ts`**: Update English titles, descriptions, CTAs from CV-EN + projects
   - **`localized/de.ts`**: Update German translations from CV-DE + projects

4. **Dashboard Item ID Mapping:**

   | Item ID | Vault Source |
   |---------|--------------|
   | `ai-consulting` | CV skills (AI/ML section) + P9 (MCP Server) |
   | `open-source` | Projects P3 (@awesome-nodes), CV open source section |
   | `consumer-software` | CV work experience (Treiber-Studio) |
   | `web-development` | CV skills (Web Technologies) + P1 (teslasoft.de) |
   | `devops-consulting` | CV skills (DevOps) + P5 (Server-Bootstrap) |
   | `it-consulting` | CV work experience (consulting roles) |
   | `knowledge-graph` | Projects P3, CV skills (visualization) |
   | `mcp-integration` | Projects P9 (MCP Server), CV AI/ML section |

5. **Validation:**
   - Ensure all 8 dashboard items have content in both languages
   - Verify TypeScript syntax is valid
   - Check that interface contracts are maintained

6. **Report results:**
   - List items updated with source references
   - Show any items that couldn't be matched to vault data
   - Confirm file writes

**Example Output:**
```
Updating dashboard content from Teslasoft Vault...

Reading sources:
- Goals: 2 active goals found
- Projects: 7 active projects found
- CV-EN: Loaded (20+ years experience, 15 skills)
- CV-DE: Loaded

Updating dashboard items:
✓ ai-consulting: Updated from CV AI/ML + P9
✓ open-source: Updated from P3 + CV
✓ consumer-software: Updated from CV work experience
✓ web-development: Updated from P1 + CV
✓ devops-consulting: Updated from CV DevOps + P5
✓ it-consulting: Updated from CV consulting
✓ knowledge-graph: Updated from P3 + CV
✓ mcp-integration: Updated from P9 + CV

Files updated:
- dashboardItems.ts (no changes - layout preserved)
- localized/en.ts (8 items updated)
- localized/de.ts (8 items updated)

Dashboard update complete!
```

### If `$ARGUMENTS` is empty or contains other text:

**Load the Teslasoft context** (default behavior - see agenda below).

---

## Teslasoft Agenda

### Company Profile

**Company:** Teslasoft
**Founded:** 2007 (revived 2024)
**Owner:** Christian Kusmanow
**Type:** B2B AI Consulting, Open Source
**Industry:** Artificial Intelligence, NLP/RAG, MCP (Model Context Protocol)
**Location:** Würselen/Aachen, Germany

### Mission Statement

Teslasoft develops innovative, intelligent, flexible, robust, and scalable IT product solutions using an "Open Innovation" approach with a strong focus on sustainability. Every software project is accompanied by sustainable framework development and documentation.

### Core Values

1. **Self-commitment** (Selbstverpflichtung)
2. **Helpfulness** (Hilfsbereitschaft)
3. **Initiative** (Initiative)
4. **Respect** (Respekt)
5. **Integrity** (Integrität)
6. **Continuous Improvement** (Kontinuierliche Verbesserung)

### Strategic Focus Areas (2024-2026)

1. **AI/RAG Architecture Consulting**
   - Knowledge Graph development for code analysis
   - NLP and LLM integration
   - Model Context Protocol (MCP) implementations
   - Retrieval Augmented Generation (RAG) systems

2. **Open Source Portfolio**
   - Canvas-Desktop: Desktop-like experience in web applications
   - KnowledgeGraph: TypeScript AST parser for code visualization
   - @awesome-nodes: Node.js library ecosystem
   - My CV: Open Source CV management with Obsidian + Claude
   - WebStatic: PHP/TypeScript CMS framework with admin scaffolding

3. **Developer Experience (DX)**
   - MVVM architecture patterns
   - TDD/CI/CD automation
   - Monorepo management with PNPM/NX

### Current Goals

#### Q1 2026 (Active)

**G-2026-Q1: Teslasoft Portfolio fertigstellen**

Key Results:
- KR1: teslasoft.de live with Docs
- KR2: @awesome-nodes/* Docs + Examples published
- KR3: CV as structured data + Open Source project ✅

#### Q2 2026 (Planning)

**G-2026-Q2: GT SWEATLORDS Community Portal**
- CI/CD Pipeline setup

### Active Projects

| ID | Project | Status | Priority | Focus |
|----|---------|--------|----------|-------|
| P1 | Teslasoft.de Website | active | urgent-important | Doc-Site, API-Docs, Showcases |
| P2 | IoT Showcase | active | important | Hardware/Software demo |
| P3 | @awesome-nodes Showcase | active | urgent-important | Library docs + examples (441 E2E tests!) |
| P4 | CV Notion-Page | completed | important | DE/EN Notion pages live |
| P5 | Server-Bootstrap | pending | urgent | Infrastructure setup |
| P6 | FixItAachen.de | planning | backlog | Mockup preparation |
| P7 | GT-SWEATLORDS CI/CD | planning | backlog | Event Server Manager |
| P8 | ChatChief LUA App | planning | backlog | Text Presets, MVVM Sandbox |
| P9 | MCP Server | planning | important | AI tool integration |
| P10 | CV als strukturierte Daten | completed | important | JSON CV schema (DE/EN) |
| P11 | My CV Open Source | completed | important | Community project |
| P12 | WebStatic PHP CMS | active | important | DatabaseObject ORM, REST API |
| P13 | Admin SPA Dock-Spawn | active | important | Dockable widgets, Durandal |
| P14 | Multi-Domain Management | active | important | Domain routing, multi-tenant |
| P15 | Grunt TS Build System | active | important | Fluent Grunt config |
| P16 | Source Code Licensing | active | urgent-important | Dual licensing (MIT + Commercial) |
| P17 | Repository Inventory | on-hold | important | TeamProjects audit + cleanup |
| P18 | IoT Admin Showcase | active | important | Angular MVVM patterns showcase |
| P19 | Agent Skills Extraction | completed | important | SDL, Context Budget, Auth Pattern |
| P20 | AI Context Engineering | active | important | Token optimization, bundle segmentation |

### Project Summary

- **Active:** 9 (P1, P2, P3, P12, P13, P14, P15, P18, P20)
- **On-hold:** 1 (P17)
- **Pending:** 1 (P5)
- **Planning:** 4 (P6, P7, P8, P9)
- **Completed:** 4 (P4, P10, P11, P19)

### Technology Stack

**Primary Languages:**
- TypeScript (0.9-5.7)
- C# (1.0-10)
- PHP (4.0-8)

**Frontend:**
- React, Angular, Next.js
- Three.js, D3.js (Visualization)
- WebGL, WebXR (AR/VR)
- Tailwind, MVVM

**Backend:**
- Node.js, Bun, NestJS
- Electron, Vite
- TypeORM, PostgreSQL, Redis

**AI/ML:**
- LlamaIndex, Ollama
- OpenAI API, MCP
- NLP, RAG architectures

**DevOps:**
- Docker, Kubernetes
- GitLab CI/CD, TeamCity
- Firebase, CapRover
- NX 22 (Monorepo tooling)

### Professional Expertise

Christian Kusmanow brings 20+ years of software engineering experience:

- **Architecture:** MVVM, MVC, DDD, SOA, Microservices
- **Leadership:** Team Lead, CTO/CIO, Scrum Master, Product Owner
- **Domains:** IoT, ERP, eCommerce, XR/AR/VR
- **Clients:** INFORM GmbH, Manyfolds GmbH, The.NextGen GmbH, Wipro/ABB

### Signature Strengths

1. **Model-Driven Frontend Development** with MVVM
2. **Custom Software Development** (Rapid Prototyping)
3. **Framework/SDK Development** (Standard Development)
4. **AI-Enhanced Knowledge Management** (Obsidian + Claude + MCP)
5. **DevOps/Merge-Master** workflows

### Brand Positioning

Teslasoft positions itself as a **Thought Leader** in:
- AI-assisted Personal Knowledge Management (PKM)
- Code-as-Knowledge-Graph visualization
- Open Source tooling for developers

### Repository Paths

**Windows:**
- Teslasoft Projects: `D:\TeamProjects\Teslasoft\`
- AwesomeNodes: `D:\TeamProjects\AwesomeNodes\`
- GT-SWEATLORDS: `D:\TeamProjects\GT-SWEATLORDS\`
- My CV: `D:\TeamProjects\Teslasoft\my-cv`

**WSL/Linux:**
- Teslasoft Projects: `/mnt/d/TeamProjects/Teslasoft/`
- AwesomeNodes: `/mnt/d/TeamProjects/AwesomeNodes/`
- GT-SWEATLORDS: `/mnt/d/TeamProjects/GT-SWEATLORDS/`

### Key Vault Resources

| Resource | Path | Description |
|----------|------|-------------|
| **TeamProjects Inventory** | `40_Resources/TeamProjects Inventory.md` | Directory structure, naming conventions, owner collections |
| **CV (DE)** | `40_Resources/CV/cv-de.json` | German CV structured data |
| **CV (EN)** | `40_Resources/CV/cv-en.json` | English CV structured data |

**TeamProjects Inventory** documents:
- 36 directories across 6 categories
- Owner collections: Teslasoft, AwesomeNodes, MarkusFaatz, GT-SWEATLORDS
- Naming conventions (PascalCase, kebab-case, underscore prefix)
- Third-party fork policy (DO NOT modify licenses)
- Licensing status cross-references P16

### External Links

- GitLab: `gitlab.com/awesome-nodes/`
- GitHub: `github.com/teslasoft-de/`
- My CV (GitHub): `github.com/teslasoft-de/my-cv`

---

## Source Files for Updates

When running `/teslasoft update-agenda`, data is extracted from:

| Data Type | Source Path |
|-----------|-------------|
| Goals | `D:\TeamProjects\Teslasoft\Vault\Teslasoft\10_Goals\G-*.md` |
| Projects | `D:\TeamProjects\Teslasoft\Vault\Teslasoft\20_Projects\P*.md` |
| CV/Profile | `D:\TeamProjects\Teslasoft\Vault\Teslasoft\40_Resources\CV\cv-de.json` |
| Areas | `D:\TeamProjects\Teslasoft\Vault\Teslasoft\30_Areas\*.md` |
| TeamProjects Inventory | `D:\TeamProjects\Teslasoft\Vault\Teslasoft\40_Resources\TeamProjects Inventory.md` |

---

## Usage Guidelines

When this skill is invoked without arguments:

1. **Align all recommendations** with Teslasoft's mission and values
2. **Prioritize technologies** from the established stack
3. **Reference active projects** when suggesting related work
4. **Maintain German/English** language mix (German for project names, English for technical content)
5. **Consider the portfolio goal** when discussing priorities
6. **Respect the PARA/GTD structure** of the Obsidian vault (if in vault context)

## Context Integration

After invoking `/teslasoft`, the agent should:

- Be aware of the current Q1 2026 portfolio completion goal
- Understand the AI/RAG consulting focus
- Know the active project landscape
- Apply Teslasoft's core values to recommendations
- Use the established technology preferences

## Example Usage

### Load Context
```
User: /teslasoft

Claude:
Teslasoft agenda loaded. I'm now contextually aware of:

- Current Goal: Q1 2026 Portfolio Completion
- Focus: AI/RAG Consulting, Open Source, Developer Experience
- Active Projects: 3 active, 1 pending, 4 planning, 3 completed
- Tech Stack: TypeScript, React, Node.js, MCP, RAG

How can I assist with your Teslasoft initiatives today?
```

### Update Agenda
```
User: /teslasoft update-agenda

Claude:
Updating Teslasoft agenda from vault sources...

1. Reading goals from 10_Goals/...
2. Reading projects from 20_Projects/...
3. Reading CV data from 40_Resources/CV/...

Updated:
- Goals: 3 found (1 active, 2 planning)
- Projects: 11 found (3 active, 1 pending, 4 planning, 3 completed)
- Tech stack: Synchronized

Files updated:
- C:\Users\Chris\.claude\skills\teslasoft\SKILL.md
- .claude/skills/teslasoft.md (project)

Agenda sync complete!
```

## Related Skills

- `/sync-cv` - Synchronize CV data to Notion (project-specific, available in Teslasoft Vault)
- `/webstatic` - WebStatic PHP/TypeScript CMS framework context
- `/repomix` - Repomix tool for packing codebases into AI-friendly formats

### Update Dashboard Example
```
User: /teslasoft update-dashboard

Claude:
Updating dashboard content from Teslasoft Vault...

Reading sources:
- Goals: 2 active goals found (G-2026-Q1, G-2026-Q2)
- Projects: 7 active projects found
- CV-EN: Loaded successfully
- CV-DE: Loaded successfully

Mapping vault data to dashboard items...

✓ ai-consulting: Updated from CV AI/ML skills + P9 (MCP Server)
✓ open-source: Updated from P3 (@awesome-nodes) + CV
✓ consumer-software: Updated from CV Treiber-Studio experience
✓ web-development: Updated from P1 (teslasoft.de) + CV Web Technologies
✓ devops-consulting: Updated from CV DevOps + P5 (Server-Bootstrap)
✓ it-consulting: Updated from CV consulting experience
✓ knowledge-graph: Updated from P3 + CV visualization skills
✓ mcp-integration: Updated from P9 + CV AI/ML section

Files updated:
- apps/home/src/app/modules/dashboard/model/localized/en.ts
- apps/home/src/app/modules/dashboard/model/localized/de.ts

Dashboard content synchronized with Teslasoft Vault!
```

---

## Metadata

**Last Updated:** 2026-01-23
**Version:** 1.8.0
**Author:** Christian Kusmanow / Claude
**Changelog:**
- v1.8.0: SDL compliance - Added YAML frontmatter with name, description, triggers, negative_triggers
- v1.7.0: Added P18 (IoT Admin Showcase), P19 (Agent Skills Extraction - completed), P20 (AI Context Engineering). P17 moved to on-hold. Now 9 active, 1 on-hold, 1 pending, 4 planning, 4 completed
- v1.6.0: Added Key Vault Resources section with TeamProjects Inventory reference
- v1.5.0: Added P16 (Source Code Licensing) and P17 (Repository Inventory) - now 9 active projects
- v1.4.1: Verified agenda sync - all project statuses current (7 active, 1 pending, 4 planning, 3 completed)
- v1.4.0: Added `update-dashboard` subcommand for Dashboard MVC module sync

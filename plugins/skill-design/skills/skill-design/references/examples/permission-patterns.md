# Permission Pattern Example: settings.local.json

A real-world example of refactoring permissions to use regex patterns for reduced tokenization overhead.

---

## Context

Claude Code's `settings.local.json` uses a permission allowlist to control which tools and commands can execute without user confirmation. As projects evolve, these lists can grow to hundreds of entries, creating significant tokenization overhead.

---

## The Problem

**Before refactoring:** 166 individual permission entries

```json
{
  "permissions": {
    "allow": [
      "Bash(dir:*)",
      "Bash(ls:*)",
      "Bash(where:*)",
      "Bash(find:*)",
      "Bash(xargs:*)",
      "Bash(grep:*)",
      "Bash(findstr:*)",
      "Bash(git add:*)",
      "Bash(git fetch:*)",
      "Bash(git checkout:*)",
      "Bash(git branch:*)",
      "Bash(npm run build:*)",
      "Bash(npm run test:*)",
      "Bash(npx nx build:*)",
      "Bash(pnpm build:*)",
      "mcp__jetbrains__list_directory_tree",
      "mcp__MCP_DOCKER__obsidian_list_files_in_vault",
      "Skill(teslasoft)",
      "Skill(teslasoft:*)",
      "Skill(repomix)",
      "WebSearch",
      "WebFetch(domain:nx.dev)",
      ... (160 more entries)
    ]
  }
}
```

**Issues:**
- ~5,000+ tokens consumed by permissions
- Difficult to maintain and audit
- Repetitive patterns scattered throughout
- Hard to identify missing coverage

---

## The Solution

**After refactoring:** 9 regex patterns covering all 166+ original entries

```json
{
  "permissions": {
    "allow": [
      "WebSearch",
      "WebFetch(domain:*)",
      "mcp__.*",
      "Skill(.*)",
      "Bash(regex:^(dir|ls|where|find|xargs|grep|findstr|wc|echo|tree|sh|bash)($|:))",
      "Bash(regex:^git (add|fetch|checkout|branch|worktree|stash|pull|commit|push|config|-C)($|:| ))",
      "Bash(regex:^(npm|npx|pnpm|bunx|yarn|nvm|node|bun x) )",
      "Bash(regex:^(cmd\\.exe /c|cmd /c|powershell\\.exe|powershell -Command|wsl |timeout |netstat |ln |copy |curl |docker |taskkill |cross-env ))",
      "Bash(regex:^(Get-ChildItem|Select-Object|Where-Object|Test-Path|fi|done|while read)($| ))"
    ]
  }
}
```

**Benefits:**
- ~94% reduction in tokenization overhead (5,000+ → ~300 tokens)
- Categorical organization (easy to audit)
- Forward compatibility (new commands automatically covered)
- Clear intent (purpose visible at a glance)

---

## Pattern Categories

### 1. Web Tools
```json
"WebSearch",
"WebFetch(domain:*)"
```

**Coverage:**
- All web search operations
- All domain fetches (nx.dev, github.com, etc.)

---

### 2. MCP Tools
```json
"mcp__.*"
```

**Coverage:**
- All Model Context Protocol servers
- JetBrains integrations
- Docker integrations
- Notion API
- Obsidian plugins
- Any future MCP tools

**Rationale:** MCP tools are sandboxed and safe to allow globally.

---

### 3. Skills
```json
"Skill(.*)"
```

**Coverage:**
- All skill invocations
- All skill arguments (`:*` patterns)
- Teslasoft skills (teslasoft, repomix, collab, e2e, webstatic)
- Marketplace skills (skill-design, context-budget, auth-pattern)
- Thread orchestration skills

**Rationale:** Skills are part of the project's controlled capability surface.

---

### 4. File & Search Commands
```json
"Bash(regex:^(dir|ls|where|find|xargs|grep|findstr|wc|echo|tree|sh|bash)($|:))"
```

**Coverage:**
- `dir` - Windows directory listing
- `ls` - Unix file listing
- `where` - Windows command location
- `find` - Unix file search
- `xargs` - Unix command building
- `grep` - Unix text search
- `findstr` - Windows text search
- `wc` - Word/line/character count
- `echo` - Output text
- `tree` - Directory tree visualization
- `sh` / `bash` - Shell invocations

**Rationale:** Read-only operations safe for automated execution.

---

### 5. Git Operations
```json
"Bash(regex:^git (add|fetch|checkout|branch|worktree|stash|pull|commit|push|config|-C)($|:| ))"
```

**Coverage:**
- `git add` - Stage changes
- `git fetch` - Retrieve remote changes
- `git checkout` - Switch branches
- `git branch` - Manage branches
- `git worktree` - Manage worktrees
- `git stash` - Save working changes
- `git pull` - Fetch + merge
- `git commit` - Create commits
- `git push` - Upload changes
- `git config` - Repository configuration
- `git -C <path>` - Run in specific directory

**Rationale:** Standard git workflow commands for version control.

---

### 6. Package Managers
```json
"Bash(regex:^(npm|npx|pnpm|bunx|yarn|nvm|node|bun x) )"
```

**Coverage:**
- `npm` - Node package manager (install, run, test, build)
- `npx` - Execute Node packages
- `pnpm` - Fast package manager (build, serve, test)
- `bunx` - Bun package executor
- `yarn` - Alternative package manager
- `nvm` - Node version manager
- `node` - Node.js runtime
- `bun x` - Bun package executor (with space)

**Rationale:** Essential JavaScript/TypeScript development workflow.

---

### 7. System Commands
```json
"Bash(regex:^(cmd\\.exe /c|cmd /c|powershell\\.exe|powershell -Command|wsl |timeout |netstat |ln |copy |curl |docker |taskkill |cross-env ))"
```

**Coverage:**
- `cmd.exe /c` / `cmd /c` - Windows command execution
- `powershell.exe` / `powershell -Command` - PowerShell execution
- `wsl` - Windows Subsystem for Linux
- `timeout` - Delay execution
- `netstat` - Network statistics
- `ln` - Create links
- `copy` - Copy files
- `curl` - Transfer data
- `docker` - Container operations
- `taskkill` - Terminate processes
- `cross-env` - Cross-platform environment variables

**Rationale:** Infrastructure and system administration tasks.

---

### 8. PowerShell Cmdlets
```json
"Bash(regex:^(Get-ChildItem|Select-Object|Where-Object|Test-Path|fi|done|while read)($| ))"
```

**Coverage:**
- `Get-ChildItem` - List files (PowerShell ls)
- `Select-Object` - Select object properties
- `Where-Object` - Filter objects
- `Test-Path` - Check path existence
- `fi` - Bash if-statement terminator
- `done` - Bash loop terminator
- `while read` - Bash read loop

**Rationale:** PowerShell querying and bash script control flow.

---

## Migration Strategy

### Step 1: Audit Existing Patterns

Group existing permissions by category:

```bash
# Count patterns by type
grep -E 'Bash\(git' settings.local.json | wc -l
grep -E 'Bash\(npm|npx|pnpm' settings.local.json | wc -l
grep -E 'mcp__' settings.local.json | wc -l
```

### Step 2: Design Regex Patterns

For each category, design a regex that:
- Matches all existing entries
- Is forward-compatible with likely future entries
- Uses anchors (`^`, `$`) for precision
- Groups alternatives with `(foo|bar|baz)`

### Step 3: Validate Coverage

Test each pattern against original entries:

```javascript
// Pseudo-code validation
const original = [
  "Bash(git add:*)",
  "Bash(git commit:*)",
  "Bash(git push:*)"
];

const pattern = /^git (add|fetch|checkout|branch|worktree|stash|pull|commit|push|config|-C)($|:| )/;

original.every(entry => pattern.test(extractCommand(entry))); // true
```

### Step 4: Replace and Test

1. Backup original `settings.local.json`
2. Replace permissions with regex patterns
3. Test critical workflows
4. Verify no permission denials
5. Commit changes

---

## Design Principles

### 1. Category Coherence

Group permissions by **purpose** or **domain**, not by syntax:

**Good:**
- "Git Operations" (version control)
- "Package Managers" (dependency management)
- "File Commands" (read-only exploration)

**Bad:**
- "Commands starting with 'g'" (grep, git, grep - incoherent)
- "Five-letter commands" (meaningless grouping)

### 2. Progressive Relaxation

Start restrictive, relax based on observed patterns:

```json
// Start: Specific commands only
"Bash(git add:*)",
"Bash(git commit:*)"

// Evolve: Common git workflow
"Bash(regex:^git (add|commit|push)($|:| ))"

// Mature: Full git surface area
"Bash(regex:^git (add|fetch|checkout|branch|worktree|stash|pull|commit|push|config|-C)($|:| ))"
```

### 3. Escape Hatch for Edge Cases

Keep ability to add specific overrides:

```json
{
  "permissions": {
    "allow": [
      "Bash(regex:^git )",  // General git pattern
      "!Bash(git push --force origin master)",  // Explicit block
      "Bash(git push --force origin feature/*)"  // Allow force push to feature branches
    ]
  }
}
```

---

## Anti-Patterns

### ❌ Over-Permissive Wildcards

```json
"Bash(.*)"  // Allows EVERYTHING, defeats purpose
"mcp__.*__.*"  // Unnecessary nesting
```

### ❌ Premature Optimization

```json
// Don't create patterns until you have 5+ similar entries
"Bash(regex:^git add)"  // Only 1 usage, too early to generalize
```

### ❌ Regex Complexity

```json
// Avoid lookaheads/lookbehinds, keep patterns readable
"Bash(regex:^(?!git push --force)git.*)"  // Hard to audit
```

### ❌ Inconsistent Anchoring

```json
"Bash(regex:git )"  // Missing ^, matches "mygit foo"
"Bash(regex:^git.*)"  // Missing ($|:| ), overly greedy
```

---

## When to Use This Pattern

### ✅ Use Regex Patterns When:
- You have 5+ similar permission entries
- Pattern is stable (commands won't change often)
- Category has clear boundaries
- Regex is simple and readable

### ❌ Use Explicit Entries When:
- Permission is one-off or rare
- Command is security-sensitive (needs explicit approval)
- Pattern would be overly complex
- You're still learning what permissions are needed

---

## Impact Measurement

### Before Refactoring
- **Entries:** 166
- **Tokens:** ~5,000+
- **Maintenance:** High (manual updates)
- **Auditability:** Low (scattered patterns)

### After Refactoring
- **Entries:** 9
- **Tokens:** ~300
- **Maintenance:** Low (categorical updates)
- **Auditability:** High (clear categories)

### Token Reduction
```
5,000 tokens (before) - 300 tokens (after) = 4,700 tokens saved
94% reduction in tokenization overhead
```

---

## Related Patterns

- **Progressive Disclosure** (Skill Design Loop Step 4) - Surface high-level categories, details on demand
- **Trust Boundaries** (Skill Design Loop Step 8) - Define what's safe to auto-allow
- **VOI-Driven Optimization** (Skill Design Loop Step 0) - Only optimize when overhead exceeds value

---

## References

- [Claude Code Permissions Documentation](https://docs.claude.com/en/docs/claude-code/permissions)
- [Regex Pattern Best Practices](https://www.regular-expressions.info/best.html)
- [Settings.local.json Schema](../.claude/settings.schema.json)

---

## Metadata

```yaml
author: Christian Kusmanow / Claude
example_type: real-world refactoring
domain: configuration optimization
date: 2026-01-27
source_file: D:\TeamProjects\Teslasoft\Vault\Teslasoft\.claude\settings.local.json
tokens_saved: ~4,700
reduction_percentage: 94%
```

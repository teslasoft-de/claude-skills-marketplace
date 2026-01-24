# Auto-Discovery Workflow

The `auto` command analyzes the project structure and user intent to build an optimized repomix command.

## Project Type Detection

| Indicator Files/Dirs | Project Type | Auto Behavior |
|---------------------|--------------|---------------|
| `.obsidian/` | Obsidian Vault (Documentation System) | Auto-collect content only |
| `.vscode/` + `src/` | Code Project | Ask user for scope |
| `package.json` + `src/` | Node.js/TypeScript Project | Ask user for scope |
| `composer.json` | PHP Project | Ask user for scope |
| `Cargo.toml` | Rust Project | Ask user for scope |
| `go.mod` | Go Project | Ask user for scope |
| `pom.xml` / `build.gradle` | Java Project | Ask user for scope |

---

## Documentation Systems (Obsidian, etc.)

**ALWAYS exclude infrastructure directories:**
```
.obsidian/          # Obsidian app config, plugins, themes
.git/               # Version control
.claude/            # Claude Code config (unless explicitly requested)
.vscode/            # Editor config
.prompts/           # Prompt injection files (conversation starters)
node_modules/       # Dependencies
```

**Auto-collect content patterns:**
```bash
bunx repomix --include "**/*.md,**/*.json" --ignore ".obsidian/**,.git/**,.claude/**,.prompts/**,node_modules/**" -o vault-content.xml
```

**No user prompt needed** - documentation systems have clear content boundaries.

---

## Code Projects

**ALWAYS ask the user before collecting.** Present options:

```
🔍 Detected: [Project Type] project

What would you like to include in the bundle?

1. **Full codebase** - All source files (excludes node_modules, dist, etc.)
2. **Source only** - Just src/ directory
3. **Specific subsystem** - Choose directories/patterns
4. **Config + Docs** - Configuration files and documentation only
[ ] **Compress** - Compress output via Tree-sitter

Or describe what you're trying to accomplish, and I'll suggest optimal patterns.
```

---

## Infrastructure Exclusions (ALWAYS applied)

These directories are NEVER included regardless of project type:
```
.git/               # Git internals
.obsidian/          # Obsidian config
.vscode/            # VS Code config
.idea/              # JetBrains IDE config
.claude/            # Claude Code config
.prompts/           # Prompt injection files (conversation starters)
node_modules/       # Node dependencies
vendor/             # PHP/Composer dependencies
__pycache__/        # Python cache
target/             # Rust/Java build output
dist/               # Build output
build/              # Build output
.next/              # Next.js build
.nuxt/              # Nuxt.js build
.cache/             # Various caches
coverage/           # Test coverage
*.log               # Log files
*.lock              # Lock files (package-lock.json, yarn.lock, etc.)
```

---

## Intent-Based Patterns

| Intent | Include Patterns | Exclude Patterns |
|--------|------------------|------------------|
| Full codebase | `*.ts,*.tsx,*.js,*.jsx,*.json,*.md` | [Infrastructure] + `**/*.test.*` |
| TypeScript project | `**/*.ts,**/*.tsx,tsconfig.json,package.json` | [Infrastructure] + `**/*.d.ts,**/*.test.ts` |
| PHP project | `**/*.php,**/*.pug,**/*.json,**/*.md` | [Infrastructure] + `cache` |
| Frontend only | `src/**/*.tsx,src/**/*.ts,src/**/*.css,src/**/*.scss` | [Infrastructure] + `**/*.test.*,**/*.spec.*` |
| Backend only | `src/api/**/*,src/server/**/*,src/services/**/*` | [Infrastructure] + `**/*.test.*` |
| Config analysis | `*.json,*.yaml,*.yml,*.toml,*.config.*` | [Infrastructure] |
| Documentation | `**/*.md,**/README*,**/CLAUDE.md,docs/**/*` | [Infrastructure] |

---

## Example Commands

**IMPORTANT:** Before running any auto command, clean up old output files:
```bash
rm -f repomix-output.xml vault-content.xml codebase-bundle.xml src-bundle.xml
```

**Documentation System (Obsidian Vault) - NO prompt needed:**
```bash
bunx repomix --include "**/*.md,**/*.json" --ignore ".obsidian/**,.git/**,.claude/**,.prompts/**,node_modules/**,.vscode/**,repomix-output.xml,vault-content.xml" -o vault-content.xml
```

**Code Project - After user selects "Full codebase":**
```bash
bunx repomix --include "src/**/*.ts,src/**/*.tsx,package.json,tsconfig.json,README.md,CLAUDE.md" --ignore ".git/**,.obsidian/**,.claude/**,.prompts/**,.vscode/**,.idea/**,node_modules/**,dist/**,build/**,coverage/**,**/*.test.ts,**/*.spec.ts,**/*.d.ts,*.log,*.lock,repomix-output.xml" -o codebase-bundle.xml
```

**Code Project - After user selects "Source only":**
```bash
bunx repomix --include "src/**/*" --ignore ".git/**,node_modules/**,**/*.test.*,**/*.spec.*,repomix-output.xml" -o src-bundle.xml
```

**Code Project - User specifies intent: "help with auth debugging":**
```bash
bunx repomix --include "src/auth/**/*.ts,src/middleware/**/*.ts,src/routes/**/*.ts,src/types/**/*.ts,package.json,tsconfig.json,CLAUDE.md" --ignore ".git/**,.obsidian/**,.claude/**,.prompts/**,.vscode/**,.idea/**,node_modules/**,dist/**,**/*.test.ts,**/*.spec.ts,**/*.d.ts,repomix-output.xml" -o auth-debug-bundle.xml
```

---

## Post-Execution Reminder (ALWAYS include)

After successfully running the auto command, ALWAYS display:

```
✅ Repository bundle created: <output-file>
📊 Token count: ~<count> tokens

⚠️ IMPORTANT: To use this bundle effectively:
1. Start a NEW Claude session (or conversation)
2. Upload or paste the generated bundle file
3. Continue your work with the full codebase context

This ensures Claude has a fresh context window dedicated to analyzing your codebase.
```
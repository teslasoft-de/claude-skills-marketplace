# Repomix CLI Reference

## Tool Overview

**Name:** Repomix
**Purpose:** Pack entire repository into a single AI-friendly file
**Author:** yamadashy
**License:** MIT
**Repository:** https://github.com/yamadashy/repomix

### Why Use Repomix?

- **AI Context Loading**: Feed entire codebases to LLMs (Claude, ChatGPT, etc.)
- **Code Review**: Share codebase snapshots for review
- **Documentation**: Generate codebase summaries
- **Token Optimization**: Compress code while preserving structure

---

## Installation

```bash
# No installation needed (recommended)
bunx repomix

# Global install options
npm install -g repomix
bun add -g repomix
brew install repomix  # macOS/Linux
```

---

## Output Formats

| Format | Flag | Use Case |
|--------|------|----------|
| XML | `--style xml` (default) | Structured, best for most LLMs |
| Markdown | `--style markdown` | Human-readable, good for docs |
| JSON | `--style json` | Programmatic processing |
| Plain | `--style plain` | Simple text output |

---

## CLI Quick Reference

```bash
# Basic usage
bunx repomix                           # Pack current directory
bunx repomix /path/to/repo             # Pack specific path

# Output control
bunx repomix -o output.xml             # Custom output file
bunx repomix --style markdown          # Markdown format
bunx repomix --style json              # JSON format
bunx repomix --stdout                  # Output to console
bunx repomix --copy                    # Copy to clipboard

# Token optimization
bunx repomix --compress                # Compress via Tree-sitter
bunx repomix --remove-comments         # Strip code comments
bunx repomix --remove-empty-lines      # Clean blank lines

# File filtering
bunx repomix --include "src/**/*.ts"   # Include patterns
bunx repomix -i "**/*.test.ts"         # Ignore patterns
bunx repomix --no-gitignore            # Ignore .gitignore rules
bunx repomix --no-default-patterns     # Skip built-in exclusions

# Remote repositories
bunx repomix --remote user/repo        # GitHub shorthand
bunx repomix --remote https://github.com/user/repo
bunx repomix --remote <url> --remote-branch main

# Analysis
bunx repomix --token-count-tree        # Show token usage tree
bunx repomix --include-logs            # Include git history
bunx repomix --include-diffs           # Include working changes

# Security
bunx repomix --no-security-check       # Skip sensitive data scan

# Configuration
bunx repomix --init                    # Create repomix.config.json
```

---

## Configuration File

Create `repomix.config.json` for project-specific settings:

```json
{
  "output": {
    "filePath": "repomix-output.xml",
    "style": "xml",
    "compress": false
  },
  "include": ["src/**/*", "lib/**/*"],
  "ignore": {
    "customPatterns": ["**/*.test.ts", "**/*.spec.ts"]
  },
  "security": {
    "enableSecurityCheck": true
  }
}
```

---

## Token Counting

Repomix uses `o200k_base` encoding (GPT-4o) by default.

```bash
# Show token usage visualization
bunx repomix --token-count-tree

# Use different encoding
bunx repomix --token-count-encoding cl100k_base
```

---

## Security Features

- **Secretlint Integration**: Automatically detects sensitive data
- **Scanned Patterns**: API keys, passwords, tokens, credentials
- **Skip with**: `--no-security-check` (use cautiously)
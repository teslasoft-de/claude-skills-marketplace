# Repomix Plugin

Pack codebases into AI-friendly XML/Markdown bundles for context loading in Claude sessions.

## Overview

The Repomix plugin enables Claude to intelligently bundle codebases for AI consumption. It supports auto-discovery of project types, segmented bundles for large projects, and token compression.

## Features

- **Auto-Discovery**: Automatically detects project type and suggests optimal bundling strategies
- **Segmented Bundles**: Split large codebases into focused bundles (app, modules, e2e, config)
- **Token Compression**: Reduce token count via Tree-sitter compression
- **Multiple Formats**: XML (default), Markdown, JSON output
- **Security Scanning**: Built-in secretlint integration to detect sensitive data

## Installation

```bash
# Clone the marketplace
git clone https://github.com/teslasoft-de/claude-skills-marketplace.git

# Copy plugin to your Claude skills directory
cp -r plugins/repomix ~/.claude/plugins/
```

## Usage

### Commands

| Command | Action |
|---------|--------|
| `/repomix` | Load Repomix context and CLI reference |
| `/repomix pack` | Pack current directory |
| `/repomix pack --compress` | Pack with token compression |
| `/repomix auto` | Intelligent auto-discovery based on project type |
| `/repomix bundle` | Create all Teslasoft bundles |
| `/repomix status` | Show existing bundles and freshness |
| `/repomix help` | Show CLI quick reference |

### Examples

```bash
# Pack current directory
bunx repomix

# Pack with compression
bunx repomix --compress

# Pack TypeScript project
bunx repomix --include "src/**/*.ts" --compress
```

## Output Formats

| Format | Flag | Use Case |
|--------|------|----------|
| XML | `--style xml` (default) | Best for LLMs |
| Markdown | `--style markdown` | Human-readable |
| JSON | `--style json` | Programmatic |

## Bundle Types

The plugin supports creating segmented bundles for large projects:

| Bundle | Content | Approx. Tokens |
|--------|---------|----------------|
| `vault-bundle.xml` | Obsidian vault content | ~67K |
| `web-app.xml` | Core framework | ~23K |
| `web-modules.xml` | Feature modules | ~32K |
| `web-e2e.xml` | E2E tests | ~7K |
| `web-config.xml` | Build configs | ~5K |

## References

The plugin includes detailed reference documentation:

- **CLI Reference**: Full command documentation
- **Bundle Workflow**: Bundle creation process
- **Auto-Discovery**: Intelligent file selection
- **Teslasoft Integration**: Project-specific workflows

## License

MIT License - See LICENSE for details.

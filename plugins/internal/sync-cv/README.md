# Sync-CV Plugin

**Internal Plugin** - Not for public distribution

Synchronize CV from Obsidian vault to Notion pages.

## Installation

This is an internal plugin for Teslasoft use only.

## Usage

```
/sync-cv              # Sync DE only
/sync-cv --en         # Sync EN only
/sync-cv --all        # Sync both DE and EN
/sync-cv --dry-run    # Show changes without applying
```

## Features

- Reads markdown files with YAML frontmatter
- Updates Notion pages and databases
- Multi-language CV management (DE/EN)
- Position and work experience sync
- Preserves Obsidian as single source of truth

## Workflow

1. Reads CV files from Obsidian vault
2. Parses YAML frontmatter for positions
3. Updates Notion main pages
4. Updates Notion work experience database

## Keywords

cv, lebenslauf, notion, sync, obsidian, resume, curriculum-vitae, multilingual

## Author

Teslasoft <contact@teslasoft.de>

## License

MIT (Internal use only)

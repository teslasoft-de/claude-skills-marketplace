# IntelliJ IDEA Plugin

Complete IntelliJ IDEA integration for Claude agents through MCP server.

## Overview

The IDEA plugin provides comprehensive IDE control and automation (v3.0.0 — merged from idea, idea-tools, idea-automation):

| Skill | Description |
|-------|-------------|
| **mcp-tools** | Base MCP server integration: file ops, editor, VCS, debugging, scopes |
| **idea-tools** | Advanced automation overview: changelist, module sync, config backup |
| **changelist-mgmt** | Changelist organization by project/PARA structure |
| **commit-bookmarks** | Commit Drone changelists synchronized to IDEA bookmark groups |
| **module-sync** | Module synchronization with Git submodules |
| **config-backup** | Rolling configuration backups with restore |
| **maintenance-cycle** | Automated maintenance workflow (backup, sync, verify, report) |
| **project-onboarding** | New project setup workflow |
| **vault-structure-sync** | PARA-specific IDEA sync for Obsidian vault projects |

## Skills

### mcp-tools (Base Integration)

Control IntelliJ IDEA through the Model Context Protocol server.

**Commands:**
```
/idea                    # Show IDE status
/idea files              # List open files
/idea tree               # Project structure
/idea vcs                # Git status
/idea scopes             # File scopes & colors
/idea open <path>        # Open file
/idea run <config>       # Run configuration
/idea search <query>     # Search in files
```

### Worker Skills (from idea-tools)

**Commands:**
```
/idea changelist              # Changelist status
/idea changelist organize     # Organize by project/PARA
/idea changelist create NAME  # Create changelist
/idea changelist generate     # Generate commit messages
/idea commit-bookmarks        # Sync Commit Drone preview to IDEA bookmarks
/idea sync-modules            # Sync with Git submodules
/idea backup                  # Create config backup
/idea restore                 # List/restore backups
```

### Orchestration Skills (from idea-automation)

**Commands:**
```
/idea maintenance             # Full maintenance cycle
/idea onboard                 # New project setup
/idea vault-sync              # PARA-specific sync
```

### Commit Drone Bookmarks

`/idea commit-bookmarks` calls the Drone workflow that writes `.idea/bookmarks.json`
from the current Commit Drone preview. Managed groups are named `[Commit] ...`;
manual bookmark groups are preserved and stale managed groups are replaced.

## Installation

```bash
# Clone the marketplace
git clone https://gitlab.com/teslasoft-de/ai/claude-skills-marketplace.git

# Copy plugin to your Claude plugins directory
cp -r plugins/idea ~/.claude/plugins/
```

## Prerequisites

The JetBrains MCP server must be configured and running:

1. **IntelliJ IDEA** must be open with the MCP Server plugin enabled
2. **MCP Server** must be added to Docker MCP Gateway:
   ```
   mcp-find jetbrains
   mcp-config-set jetbrains {"port": <PORT>}
   mcp-add jetbrains
   ```
3. The port can be found in Claude Desktop config under `IJ_MCP_SERVER_PORT`

## Available MCP Tools

### File Operations

| Tool | Description |
|------|-------------|
| `create_new_file_with_text` | Create a new file with specified content |
| `get_file_text_by_path` | Read file contents by relative path |
| `replace_file_text_by_path` | Replace entire file content |
| `replace_specific_text` | Find and replace text in a specific file |
| `find_files_by_name_substring` | Search for files by name pattern |
| `list_files_in_folder` | List files in a directory |
| `list_directory_tree_in_folder` | Get hierarchical project structure |

### Editor Operations

| Tool | Description |
|------|-------------|
| `get_open_in_editor_file_path` | Get path of currently active file |
| `get_open_in_editor_file_text` | Get content of currently active file |
| `get_all_open_file_paths` | List all open file paths |
| `get_all_open_file_texts` | Get content of all open files |
| `get_selected_in_editor_text` | Get currently selected text |
| `replace_selected_text` | Replace selected text |
| `open_file_in_editor` | Open a file in the editor |

### Project & VCS

| Tool | Description |
|------|-------------|
| `get_project_modules` | List all project modules with dependencies |
| `get_project_dependencies` | List all project dependencies |
| `get_project_vcs_status` | Get Git/VCS status of files |
| `find_commit_by_message` | Search commits by message |
| `search_in_files_content` | Search text across all project files |

### Run & Debug

| Tool | Description |
|------|-------------|
| `get_run_configurations` | List available run configurations |
| `run_configuration` | Execute a run configuration by name |
| `get_debugger_breakpoints` | List all breakpoints |
| `toggle_debugger_breakpoint` | Add/remove breakpoint at line |

## Version History

| Version | Changes |
|---------|---------|
| 3.0.0 | Merged idea-tools + idea-automation into unified plugin |
| 2.0.0 | Added idea-tools skill (advanced automation overview) |
| 1.0.0 | Initial release (mcp-tools only) |

## License

MIT License - See LICENSE for details.

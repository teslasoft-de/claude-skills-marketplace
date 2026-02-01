# IntelliJ IDEA Plugin

Complete IntelliJ IDEA integration for Claude agents through MCP server.

## Overview

The IDEA plugin provides comprehensive IDE control and automation:

| Skill | Description |
|-------|-------------|
| **mcp-tools** | Base MCP server integration: file ops, editor, VCS, debugging, scopes |
| **idea-tools** | Advanced automation: changelist management, module sync, config backup |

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

**Capabilities:**
- File operations (create, read, replace, search)
- Editor control (open, select, replace text)
- Run configurations & debugging
- VCS integration (status, commit search)
- Scopes & file colors configuration

### idea-tools (Advanced Automation)

Extended automation capabilities for project organization.

**Commands:**
```
/idea changelist              # Changelist status
/idea changelist organize     # Organize by project/PARA
/idea changelist create NAME  # Create changelist
/idea changelist generate     # Generate commit messages
/idea sync-modules            # Sync with Git submodules
/idea backup                  # Create config backup
/idea restore                 # List/restore backups
```

**Capabilities:**
- Changelist organization by project ID (P1-P24) and PARA folders
- Module synchronization with Git submodules
- Rolling configuration backups
- Collab skill integration for context export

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

## Error Handling

If the MCP server is not connected:
1. Use `mcp-find` with query "jetbrains" to verify availability
2. Use `mcp-config-set` to set the port configuration
3. Use `mcp-add` to activate the server

Common issues:
- **Port mismatch**: Check `IJ_MCP_SERVER_PORT` in claude_desktop_config.json
- **IDE not running**: Start IntelliJ IDEA and ensure MCP Server plugin is enabled
- **Plugin disabled**: Go to Settings > Plugins > MCP Server and enable it

## Related Plugins

- **idea-tools**: Extended IDEA automation (changelist-mgmt, module-sync, config-backup)

## License

MIT License - See LICENSE for details.

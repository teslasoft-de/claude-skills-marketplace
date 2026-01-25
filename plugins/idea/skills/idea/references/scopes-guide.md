# IntelliJ IDEA Scopes & File Colors Guide

Deep reference for configuring IntelliJ IDEA file scopes and colors.

## Overview

Scopes in IntelliJ IDEA allow you to:
- Filter searches to specific directories
- Apply different inspections per scope
- Color-code files in Project View
- Create logical groupings for large projects

## Scope Types

### Local Scopes
- Stored in IDE configuration
- Not shared via VCS
- User-specific

### Shared Scopes
- Stored in `.idea/scopes/`
- Checked into version control
- Team-accessible

## Scope Pattern Syntax Reference

### Basic Patterns

| Pattern | Matches |
|---------|---------|
| `com.example.MyClass` | Single class |
| `com.example.*` | Package (no subpackages) |
| `com.example..*` | Package + all subpackages |
| `file:src/main/*` | Files in directory |
| `file:src/main//*` | Files recursively |

### Module Scoping

```
file[ModuleName]:path//*
src[ModuleName]:package..*
test[ModuleName]:package..*
lib[ModuleName]:package..*
```

### Operators

| Operator | Meaning | Example |
|----------|---------|---------|
| `\|\|` | OR | `file:*.js\|\|file:*.ts` |
| `&&` | AND | `file:src//*&&!file:*.test.js` |
| `!` | NOT | `!file:node_modules//*` |
| `()` | Grouping | `(file:*.js\|\|file:*.ts)&&!file:*.min.*` |

### Special Patterns

| Pattern | Description |
|---------|-------------|
| `$ScopeName` | Reference another scope |
| `ext:js` | File extension filter |
| `*/` | Exclude directories |

## PARA Vault Scopes Example

For an Obsidian vault with PARA structure:

### Combined Scopes

```xml
<!-- Active Work: Inbox + Dashboard + Goals + Projects -->
<scope name="Active Work"
       pattern="file[Vault]:00_Inbox//*||file[Vault]:00_Dashboard//*||file[Vault]:10_Goals//*||file[Vault]:20_Projects//*" />

<!-- Knowledge Base: Areas + Resources + Science + Skills -->
<scope name="Knowledge Base"
       pattern="file[Vault]:30_Areas//*||file[Vault]:40_Resources//*||file[Vault]:60_Science//*||file[Vault]:70_Skills//*" />
```

### Individual Folder Scopes

```xml
<scope name="00 Inbox" pattern="file[Vault]:00_Inbox//*" />
<scope name="10 Goals" pattern="file[Vault]:10_Goals//*" />
<scope name="20 Projects" pattern="file[Vault]:20_Projects//*" />
<!-- etc. -->
```

## File Colors Configuration

### Location

File colors are configured in `.idea/workspace.xml`:

```xml
<component name="FileColors">
  <fileColor scope="Scope Name" color="hexcode" />
</component>
```

### Dark Theme Palette

These colors have been tested for readability on dark backgrounds:

| Scope | Hex | RGB | Visual |
|-------|-----|-----|--------|
| Inbox | `4a4522` | 74, 69, 34 | Dark Olive Yellow |
| Dashboard | `2a4a5a` | 42, 74, 90 | Dark Steel Blue |
| Goals | `2a4a3a` | 42, 74, 58 | Dark Forest Green |
| Projects | `2e4a5a` | 46, 74, 90 | Dark Nordic Blue |
| Areas | `4a2a4a` | 74, 42, 74 | Dark Plum |
| Resources | `5a3a1a` | 90, 58, 26 | Dark Amber |
| Collab | `4a2a3a` | 74, 42, 58 | Dark Rose |
| Science | `1a4a5a` | 26, 74, 90 | Dark Teal |
| Skills | `3a2a4a` | 58, 42, 74 | Dark Violet |
| Archive | `3a3a3a` | 58, 58, 58 | Dark Gray |
| Config | `2a3a22` | 42, 58, 34 | Dark Moss |
| Infrastructure | `3a3028` | 58, 48, 40 | Dark Brown |

### Light Theme Adjustments

For light themes, use brighter variants:

| Scope | Light Hex |
|-------|-----------|
| Inbox | `f2e19d` |
| Goals | `a8e6cf` |
| Projects | `88c0d0` |
| Resources | `ffcc80` |
| Archive | `b0bec5` |

## Scope Order Configuration

In `workspace.xml`, scope order affects display priority:

```xml
<component name="NamedScopeManager">
  <order>
    <scope name="Active Work" />
    <scope name="Knowledge Base" />
    <scope name="00 Inbox" />
    <!-- ... -->
  </order>
</component>
```

## Usage Scenarios

### Scoped Search
1. Ctrl+Shift+F (Find in Files)
2. Click "Scope" dropdown
3. Select your custom scope

### Scoped Inspections
1. Settings > Editor > Inspections
2. Click scope selector next to inspection
3. Choose specific scope for different severity

### Project View Filtering
1. In Project tool window
2. Click dropdown next to "Project"
3. Select "Scope" view
4. Choose desired scope

## Troubleshooting

### Colors Not Appearing
1. Settings > Appearance & Behavior > File Colors
2. Enable "Enable file colors"
3. Check "Use in Editor Tabs" and "Use in Project View"

### Scope Not Working
1. Verify module name in pattern matches `.iml` file
2. Check path uses forward slashes
3. Ensure recursive `//` vs single `/` is correct

### Pattern Testing
Use Settings > Appearance & Behavior > Scopes to:
1. Create/edit scopes
2. See real-time pattern matching
3. Preview included/excluded files

## References

- [JetBrains Docs: Scopes](https://www.jetbrains.com/help/idea/configuring-scopes-and-file-colors.html)
- [JetBrains Docs: Scope Syntax](https://www.jetbrains.com/help/idea/scope-language-syntax-reference.html)
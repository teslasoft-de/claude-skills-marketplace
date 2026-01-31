# workspace.xml Format Reference

Technical reference for the ChangeListManager XML structure.

## Location

```
.idea/workspace.xml
```

## Component Structure

```xml
<component name="ChangeListManager">
  <list default="true" id="uuid-1" name="Default" comment="">
    <!-- changes -->
  </list>
  <list id="uuid-2" name="Custom Changelist" comment="Commit message">
    <!-- changes -->
  </list>
  <option name="SHOW_DIALOG" value="false" />
  <option name="HIGHLIGHT_CONFLICTS" value="true" />
  <option name="HIGHLIGHT_NON_ACTIVE_CHANGELIST" value="true" />
  <option name="LAST_RESOLUTION" value="IGNORE" />
</component>
```

## List Element

```xml
<list
  default="true"           <!-- Only one list should have this -->
  id="uuid"                <!-- UUID format, must be unique -->
  name="Changelist Name"   <!-- Display name in UI -->
  comment="Commit msg">    <!-- Pre-filled commit message -->

  <!-- Zero or more change elements -->
  <change
    beforePath="$PROJECT_DIR$/path/to/file"  <!-- Path before change -->
    beforeDir="false"                         <!-- Is directory? -->
    afterPath="$PROJECT_DIR$/path/to/file"   <!-- Path after change -->
    afterDir="false" />                       <!-- Is directory? -->
</list>
```

## Path Variables

| Variable | Meaning |
|----------|---------|
| `$PROJECT_DIR$` | Project root directory |
| `$USER_HOME$` | User home directory |
| `$APPLICATION_HOME_DIR$` | IDEA installation |

## Change Types

### Modified File

```xml
<change
  beforePath="$PROJECT_DIR$/file.txt"
  beforeDir="false"
  afterPath="$PROJECT_DIR$/file.txt"
  afterDir="false" />
```

### New File (Unversioned)

Unversioned files are NOT represented in changelists.
They appear in a separate "Unversioned Files" section in IDEA.

To track unversioned files:
1. Stage them with `git add`
2. They become "new" changes:
   ```xml
   <change
     afterPath="$PROJECT_DIR$/new-file.txt"
     afterDir="false" />
   ```

### Deleted File

```xml
<change
  beforePath="$PROJECT_DIR$/deleted-file.txt"
  beforeDir="false" />
```

### Renamed/Moved File

```xml
<change
  beforePath="$PROJECT_DIR$/old-name.txt"
  beforeDir="false"
  afterPath="$PROJECT_DIR$/new-name.txt"
  afterDir="false" />
```

## UUID Generation

Standard UUID v4 format:
```
xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
```

Example generation in JavaScript:
```javascript
function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}
```

## Changelist Naming Pattern

For project-organized commits:
```
{order}-{scope}-{description}
```

Examples:
- `1-vault-foundation`
- `3-P19-skills`
- `5-P21-harness`
- `12-vault-para`

For temporary/WIP:
- `WIP-2026-01-31-task`
- `GITIGNORE`

## Comment Field (Commit Message)

The `comment` attribute pre-fills the commit message dialog.

**Best practice:** Use full commit message format:
```xml
<list name="3-P19-skills"
      comment="[P19] Add agent skills extraction - SDL, context-budget, auth-pattern, prompt-template

- skill-design: 10-step Skill Design Loop
- context-budget: 4-tier context management
- auth-pattern: Enterprise JWT/RBAC patterns
- prompt-template: Unified prompt engineering

Co-Authored-By: Claude Opus 4.5 &lt;noreply@anthropic.com&gt;">
```

**Note:** XML escape special characters:
- `<` → `&lt;`
- `>` → `&gt;`
- `&` → `&amp;`
- `"` → `&quot;`

## Options

| Option | Values | Purpose |
|--------|--------|---------|
| `SHOW_DIALOG` | true/false | Show commit dialog after commit |
| `HIGHLIGHT_CONFLICTS` | true/false | Highlight merge conflicts |
| `HIGHLIGHT_NON_ACTIVE_CHANGELIST` | true/false | Visual distinction for non-default |
| `LAST_RESOLUTION` | IGNORE/... | Last conflict resolution choice |

## Reloading Changes

IDEA caches workspace.xml. To see changes:

1. **Quick reload:** Close and reopen Commit window (Alt+0)
2. **Full reload:** File → Invalidate Caches / Restart → Invalidate and Restart
3. **External:** Close IDEA, edit XML, reopen IDEA

## Example: Complete ChangeListManager

```xml
<component name="ChangeListManager">
  <list default="true" id="a0000001-0001-0001-0001-000000000001"
        name="1-vault-foundation"
        comment="[vault] Add Claude configuration and update gitignore">
    <change beforePath="$PROJECT_DIR$/.gitignore" beforeDir="false"
            afterPath="$PROJECT_DIR$/.gitignore" afterDir="false" />
  </list>

  <list id="a0000003-0003-0003-0003-000000000003"
        name="3-P19-skills"
        comment="[P19] Add agent skills extraction - SDL, context-budget, auth-pattern, prompt-template" />

  <list id="a0000005-0005-0005-0005-000000000005"
        name="5-P21-harness"
        comment="[P21] Add thread-orchestration-harness - agents, threads, progress tracking" />

  <option name="SHOW_DIALOG" value="false" />
  <option name="HIGHLIGHT_CONFLICTS" value="true" />
  <option name="HIGHLIGHT_NON_ACTIVE_CHANGELIST" value="true" />
  <option name="LAST_RESOLUTION" value="IGNORE" />
</component>
```

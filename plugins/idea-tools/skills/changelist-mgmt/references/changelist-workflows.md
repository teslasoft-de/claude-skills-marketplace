# Changelist Workflows

Detailed workflows for common changelist management scenarios.

## Workflow 1: Full Vault Archive

When you need to commit all untracked files with project organization.

### Steps

1. **Scan files:**
   ```bash
   git status --porcelain
   ```

2. **Analyze and categorize:**
   - Modified files (M) - existing tracked files
   - Unversioned files (??) - new files to add
   - Map each to project ID or PARA category

3. **Create changelists:**
   - One per project (P19, P20, P21, etc.)
   - One for vault-foundation
   - One for GITIGNORE (files to exclude)

4. **Generate workspace.xml:**
   ```xml
   <list id="{uuid}" name="{order}-{scope}" comment="{message}">
     <!-- changes go here -->
   </list>
   ```

5. **User review:**
   - Close/reopen IDEA Commit window
   - Drag files between changelists if needed
   - Adjust commit messages

6. **Commit sequence:**
   - Commit each changelist in order
   - Push after critical milestones

## Workflow 2: Session-Based Organization

During active development, organize changes as you work.

### Steps

1. **Start session:**
   - Create working changelist: `WIP-{date}-{task}`
   - All new changes go here initially

2. **Periodic review:**
   - Run `/idea changelist organize`
   - Split WIP into project-specific changelists

3. **End session:**
   - Run `/idea changelist sync`
   - Export context for collab
   - Commit ready changelists

## Workflow 3: Parallel Agent Work

When agents are working in parallel, track their changes.

### Steps

1. **Before agents start:**
   - Run `/idea changelist` to capture baseline

2. **During agent work:**
   - Agents may modify files
   - Changes appear in "Default Changelist"

3. **After agents complete:**
   - Run `/idea changelist organize`
   - Creates changelists based on what agents touched
   - Review and commit as appropriate

## Workflow 4: Collab Integration

Synchronize changelist context with collaboration branches.

### Steps

1. **Start collab branch:**
   ```
   /collab start project/P19/plan
   ```

2. **Work with changelists:**
   - Create changelist: `3-P19-skills`
   - Make changes, commit

3. **Sync context:**
   ```
   /idea changelist sync
   ```
   - Creates `.claude/CHANGELIST-CONTEXT.md`
   - Collab skill can read this

4. **Checkpoint/publish:**
   - Collab skill includes changelist info
   - Full context preserved for handoff

## Changelist Lifecycle

```
Created -> Active -> Ready -> Committed -> Deleted
           |          |
           v          v
         (Files     (Commit
          added)    message
                    approved)
```

## Best Practices

1. **Name changelists descriptively**
   - Include project ID when applicable
   - Use order prefix for commit sequence

2. **Pre-fill commit messages early**
   - Set comment field when creating
   - Refine before committing

3. **Review before committing**
   - Check file assignments
   - Verify commit message format

4. **Commit in logical order**
   - Foundation first (gitignore, config)
   - Dependencies before dependents
   - Infrastructure before features

5. **Clean up empty changelists**
   - Delete after committing
   - IDEA auto-removes empty lists

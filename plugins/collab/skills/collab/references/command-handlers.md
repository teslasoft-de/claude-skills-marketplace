# Command Handlers

Detailed procedures for each `/collab` command.

## /collab (status)

**If `$ARGUMENTS` is empty or contains "status":**

Show current collaboration status:

1. Detect current working directory and identify repository type (vault vs code)
2. Run `git branch --show-current` to get current branch
3. Run `git status --short` to show uncommitted changes
4. If on a collaboration branch, show:
   - Branch name and type
   - Last commit message and date
   - Uncommitted changes count
5. List other active collaboration branches in this repo

**Example Output:**
```
Collaboration Status
====================
Repository: Teslasoft Vault (vault)
Branch: project/P16/plan
Last commit: "Add licensing analysis results" (2 hours ago)
Uncommitted: 3 files modified

Other active branches:
- project/P3/docs (3 days ago)
- agenda/weekly-sync (1 week ago)
```

---

## /collab start

**Parse the branch specification:**

Extract `<scope>/<id>[/<segment>]` from arguments after "start".

**Validate branch name:**
1. For vault repos: Must start with `goal/`, `project/`, `agenda/`, `science/`, or `archive/`
2. For code repos: Must start with `feature/`, `refactor/`, `bug/`, `chore/`, or `docs/`
3. Project branches must include P# identifier (e.g., `project/P16/plan`, `feature/P3/parser`)

**Execute:**
1. Ensure working directory is clean (or offer to stash)
2. Fetch latest from origin: `git fetch origin`
3. Create and switch to new branch: `git checkout -b <branch-name>`
4. Make initial commit: `git commit --allow-empty -m "[collab] Start <branch-name>"`
5. Report success and remind about `/collab save` for progress

**Multi-repo support:**
If `--repos <alias1>,<alias2>` is provided:
1. Execute branch creation in each specified repository
2. Use appropriate branch naming for each repo type
3. Report results for each repo

**Example:**
```
User: /collab start project/P16/plan

Claude:
Creating collaboration branch...

Repository: Teslasoft Vault
Branch: project/P16/plan
Status: Created and switched

Initial commit created. Use `/collab save` to commit progress.
```

---

## /collab save

**Commit current progress:**

1. Extract optional message from arguments after "save"
2. If no message provided, generate from changed files
3. Stage all changes: `git add -A`
4. Detect repository type (vault vs code) and create commit with appropriate format:

**For Vaults (collab tag in title):**
```
[collab:<branch>] <message>

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>
```

**For Code Repos (Conventional Commits, collab tag in body):**
```
<type>(<scope>): <message>

<optional details>

[collab:<branch>]

Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>
```

5. Report commit summary

**Example (Vault):**
```
User: /collab save Added P16 scope analysis

Claude:
Saving collaboration progress...

Staged: 4 files
Commit: [collab:project/P16/plan] Added P16 scope analysis

Progress saved. Use `/collab checkpoint` when ready to push.
```

**Example (Code Repo):**
```
User: /collab save add E2E tests to docs module

Claude:
Saving collaboration progress...

Staged: 3 files
Commit: feat(docs): add E2E tests to docs module

[collab:project/P3/docs]

Progress saved. Use `/collab checkpoint` when ready to push.
```

---

## /collab checkpoint

**Commit and push for handoff:**

1. Run save workflow first (if uncommitted changes exist)
2. Push to origin: `git push -u origin <branch-name>`
3. Report push status and branch URL (if available)
4. Show summary for conversation handoff

**Example:**
```
User: /collab checkpoint Ready for review

Claude:
Creating checkpoint...

Commit: [collab:project/P16/plan] Ready for review
Pushed: origin/project/P16/plan

Checkpoint complete. This collaboration can be resumed with:
  /collab resume project/P16/plan

Summary:
- 12 commits on this branch
- 8 files changed
- Topics: Licensing analysis, git history review, scope definition
```

---

## /collab publish

**Safe remote-only fast-forward merge to target branch and cleanup:**

> **Safety Principle:** Never checkout the target branch locally. Push directly to remote to avoid leaving local repo in bad state if something fails.

**Parse `--target` flag:**
- If `--target <branch>` is provided, use that as `$TARGET`
- Default: `$TARGET=development`
- Common override: `--target master` (for repos without a development branch)

**Procedure:**

1. Ensure all changes are committed
2. Store current branch name: `git branch --show-current`
3. **Detect remote name** (repos may use `origin`, `GitLab`, `GitHub`, etc.):
   ```bash
   REMOTE=$(git remote | head -1)  # Use first available remote
   ```
4. Ensure branch is pushed to remote: `git push $REMOTE <branch-name>`
5. **[Vault Only] Run Agenda Update (Pre-Merge):**
   - Detect if working directory is vault (`D:\TeamProjects\Teslasoft\Vault\Teslasoft`)
   - If vault: Execute inline agenda update (see Vault-Specific section below)
   - Amend and push: `git add .claude/skills/teslasoft.md && git commit --amend --no-edit && git push $REMOTE <branch-name> --force-with-lease`
6. **Push to target branch (remote-only, no local checkout):**
   ```bash
   git push $REMOTE <branch-name>:$TARGET
   ```
   - This performs a fast-forward on the remote only
   - If fast-forward fails (branches have diverged), command fails safely
   - Local repo state is unchanged on failure
   - User must rebase first: `git rebase $REMOTE/$TARGET && git push $REMOTE <branch-name> --force-with-lease`
7. Update local target ref (optional, without checkout):
   ```bash
   git fetch $REMOTE $TARGET:$TARGET
   ```
8. **[Vault Only] Sync to Global Locations:**
   - Windows: `copy ".claude\skills\teslasoft.md" "C:\Users\Chris\.claude\skills\teslasoft\SKILL.md"`
   - WSL: `wsl -e bash -c "cp '/mnt/c/Users/Chris/.claude/skills/teslasoft/SKILL.md' ~/.claude/skills/teslasoft/SKILL.md"`
9. **[Vault Only] Refresh Repomix Bundle:**
   - Run repomix to create fresh vault-bundle.xml
10. Delete feature branch locally: `git branch -d <branch-name>`
11. Delete feature branch remotely: `git push $REMOTE --delete <branch-name>`
12. Switch to target branch: `git checkout $TARGET`
13. Report completion (include which target was used)

**IMPORTANT:**
- Never use `--no-ff`. Always require fast-forward to maintain linear history.
- Never checkout the target branch before the push succeeds. This prevents leaving local repo in inconsistent state.
- Use `git push $REMOTE <branch>:$TARGET` for safe remote-only merge.
- Default target is `development`. Use `--target master` for repos without a development branch.

### Vault-Specific: Agenda Auto-Update (Pre-Merge)

**Trigger:** Working directory matches vault path

**Workflow (executed while still on feature branch, BEFORE checkout master):**

**Step 3a: Read source data from vault:**
- Goals: `10_Goals/G-*.md` - Extract `status`, `horizon` from frontmatter
- Projects: `20_Projects/P*.md` - Extract `status`, `goal` links from frontmatter
- CV: `40_Resources/CV/cv-de.json` (optional, only if tech stack needs refresh)

**Step 3b: Update agenda statistics in `.claude/skills/teslasoft.md`:**
- Project table (ID, Project, Status, Priority, Focus)
- Project Summary counts (Active, On-hold, Pending, Planning, Completed)
- Update `Last Updated` date and increment version

**Step 3c: Amend last feature branch commit:**
```bash
git add .claude/skills/teslasoft.md
git commit --amend --no-edit
```

### Error Handling

**If agenda update fails:**
- Log warning: `⚠ Agenda update failed: [reason]`
- Continue with publish workflow (non-blocking)
- Report: `"Publish succeeded. Agenda update failed. Run /teslasoft update-agenda manually."`

**If global sync fails:**
- Log warning: `⚠ Global sync failed: [reason]`
- Continue with cleanup
- Report: `"Publish succeeded. Run /teslasoft update-skills manually."`

**If repomix bundle fails:**
- Log warning: `⚠ Repomix bundle failed: [reason]`
- Continue with cleanup
- Report: `"Publish succeeded. Run /repomix bundle --vault manually."`

**If fast-forward fails:**
```
User: /collab publish

Claude:
Publishing collaboration to development...

ERROR: Cannot fast-forward merge. Branches have diverged.

Remote development has commits not in your branch. To fix:

  # Fetch and rebase onto remote target
  git fetch $REMOTE development
  git rebase $REMOTE/development

  # Force-push rebased branch (safe, uses lease)
  git push $REMOTE project/P16/plan --force-with-lease

Then run `/collab publish` again.

Note: Your local repo is unchanged - safe to retry after rebase.
```

**Example (success - vault repo, default target=development):**
```
User: /collab publish

Claude:
Publishing collaboration to development...

Updating agenda...
✓ Goals: 3 (1 active, 2 planning)
✓ Projects: 20 (9 active, 1 on-hold, 1 pending, 4 planning, 4 completed)
✓ Agenda v1.8.0 amended to branch

Pushing to development (remote-only)...
✓ git push GitLab project/P16/plan:development
✓ Fast-forward: 15 commits merged

Syncing...
✓ Local development ref updated
✓ Windows Global synced
✓ WSL synced

Refreshing bundles...
✓ vault-bundle.xml (78 files, ~67K tokens)

Cleanup...
✓ Deleted project/P16/plan (local + remote)
✓ Switched to development

Collaboration published to development!
Run E2E validation, then `/collab promote` to push to master.
```

**Example (success - direct to master with --target):**
```
User: /collab publish --target master

Claude:
Publishing collaboration to master...
[same flow as above, targeting master]

Collaboration published to master!
```

---

## /collab promote

**Merge development to master after E2E validation:**

> **Purpose:** Second stage of the two-stage workflow. Use after `/collab publish` has merged feature branches into `development` and E2E validation passes.

**Procedure:**

1. Verify current branch is `development` (or `--force` to override)
2. Ensure all changes are committed
3. **Confirm with user:** "Promote development → master? This will fast-forward master to match development."
4. **Detect remote name:**
   ```bash
   REMOTE=$(git remote | head -1)
   ```
5. Ensure development is pushed to remote: `git push $REMOTE development`
6. **[Vault Only] Run Agenda Update (Pre-Merge):**
   - Same workflow as publish Step 5 (read goals/projects, update teslasoft.md)
   - Amend and push: `git add .claude/skills/teslasoft.md && git commit --amend --no-edit && git push $REMOTE development --force-with-lease`
7. **Push development to master (remote-only):**
   ```bash
   git push $REMOTE development:master
   ```
   - Fast-forward only — fails safely if master has diverged
   - Local repo state unchanged on failure
8. Update local master ref (without checkout):
   ```bash
   git fetch $REMOTE master:master
   ```
9. **[Vault Only] Sync to Global Locations:**
   - Windows: `copy ".claude\skills\teslasoft.md" "C:\Users\Chris\.claude\skills\teslasoft\SKILL.md"`
   - WSL: `wsl -e bash -c "cp '/mnt/c/Users/Chris/.claude/skills/teslasoft/SKILL.md' ~/.claude/skills/teslasoft/SKILL.md"`
10. **[Vault Only] Refresh Repomix Bundle:**
    - Run repomix to create fresh vault-bundle.xml
11. Report completion — do NOT delete the development branch (it is persistent)

**IMPORTANT:**
- The `development` branch is persistent and should never be deleted after promote.
- Stay on `development` after promote completes (ready for next feature merges).
- Same fast-forward and safety principles as publish apply.

### Error Handling

**If fast-forward fails:**
```
User: /collab promote

Claude:
Promoting development → master...

ERROR: Cannot fast-forward merge. Master has diverged from development.

Remote master has commits not in development. To fix:

  # Fetch and rebase development onto master
  git fetch $REMOTE master
  git rebase $REMOTE/master

  # Push rebased development
  git push $REMOTE development --force-with-lease

Then run `/collab promote` again.
```

**If not on development branch:**
```
User: /collab promote

Claude:
ERROR: Not on development branch (current: project/P16/plan).

Switch to development first:
  git checkout development

Or use --force to promote from current branch:
  /collab promote --force
```

**If agenda/sync/repomix fails:** Same non-blocking pattern as publish — log warning, continue, report at end.

**Example (success - vault repo):**
```
User: /collab promote

Claude:
Promoting development → master...

Updating agenda...
✓ Agenda v1.9.0 amended to development

Pushing to master (remote-only)...
✓ git push GitLab development:master
✓ Fast-forward: 8 commits merged

Syncing...
✓ Local master ref updated
✓ Windows Global synced
✓ WSL synced

Refreshing bundles...
✓ vault-bundle.xml (78 files, ~67K tokens)

Development promoted to master successfully!
Staying on development branch.
```

---

## /collab resume

**Resume existing collaboration:**

1. Extract branch name from arguments after "resume"
2. Fetch latest: `git fetch origin`
3. Switch to branch: `git checkout <branch-name>`
4. Pull latest: `git pull origin <branch-name>` (if remote exists)
5. Show branch history and context:
   - Recent commits (last 5)
   - Files changed since branching
   - Any uncommitted changes
6. Load relevant context (e.g., run `/teslasoft` if in vault)

**Example:**
```
User: /collab resume project/P16/plan

Claude:
Resuming collaboration...

Branch: project/P16/plan
Last activity: 2 hours ago

Recent commits:
- [collab:project/P16/plan] Add licensing analysis results
- [collab:project/P16/plan] Document 10 packages in scope
- [collab:project/P16/plan] Start project/P16/plan

Files changed (since branch):
- 20_Projects/P16-Licensing.md
- 20_Projects/P17-Inventory.md

Ready to continue. What would you like to work on?
```

---

## /collab list

**List all collaboration branches:**

1. Run `git branch -a` to get all branches
2. Filter for collaboration patterns:
   - Vault: `goal/`, `project/`, `agenda/`, `science/`, `archive/`
   - Code: `feature/`, `refactor/`, `bug/`, `chore/`, `docs/`
3. For each branch, get last commit date and message
4. Sort by last activity date
5. Display formatted list

**Example:**
```
User: /collab list

Claude:
Active Collaboration Branches
=============================

Teslasoft Vault:
  project/P16/plan        (2 hours ago)  "Add licensing analysis"
  project/P3/docs         (3 days ago)   "Update showcase docs"
  agenda/weekly-sync      (1 week ago)   "Q1 planning notes"

AwesomeNodes:
  feature/P3/graph-parser (1 day ago)    "Add TypeScript support"

Use `/collab resume <branch>` to continue.
```

---

## /collab abandon

**Delete current feature branch:**

1. Get current branch name
2. **Confirm with user:** "Are you sure you want to delete <branch>? This cannot be undone."
3. If confirmed:
   - Switch to master: `git checkout master`
   - Delete local branch: `git branch -D <branch-name>`
   - Delete remote branch (if exists): `git push origin --delete <branch-name>`
4. Report completion

---

## Auto-Detection (New Conversation)

When a new Claude conversation starts in a repository, automatically check for active collaboration branches.

**Detection Logic:**

1. Run `git branch --list` and filter for collaboration patterns
2. If active branches exist, display notification:

```
Active collaboration branches detected:

1. project/P16/plan (2 hours ago) - "Add licensing analysis"
2. project/P3/docs (3 days ago) - "Update showcase docs"

Resume with: /collab resume <branch>
Start new: /collab start <scope>/<id>/<segment>
```

3. Wait for user decision before proceeding

**Trigger Conditions:**
- Working directory is a known repository (vault or code)
- At least one collaboration branch exists
- Current branch is master (not already on a collab branch)

---

## Multi-Repository Workflow

When working on topics that span multiple repositories:

**Start in multiple repos:**
```
/collab start project/P16/plan --repos vault,awesome
```

**Save to all repos:**
```
/collab save --all "Updated licensing across repos"
```

**Publish all:**
```
/collab publish --all
```

**Behavior:**
1. Commands with `--all` execute in all repos with active collab branches
2. Commands with `--repos <list>` execute only in specified repos
3. Default (no flag) operates only on current working directory
# Skill Integrations

How `/collab` integrates with other skills in the Teslasoft ecosystem.

## /teslasoft Integration

- After `/collab resume` in vault, automatically suggest running `/teslasoft` to load agenda context
- Project branches (P#) link to project files in `20_Projects/`
- **During `/collab publish` in vault, automatically runs agenda update:**
  - Reads goals/projects/CV from vault source files
  - Updates teslasoft.md statistics (project counts, statuses)
  - Amends last feature branch commit to include changes
  - Fast-forward merge brings agenda update to master naturally
  - Global sync (Windows + WSL) happens after push succeeds
  - Non-blocking: publish completes even if agenda update fails (with warning)

---

## /repomix Integration

- **During `/collab publish` in vault, automatically refreshes vault bundle:**
  - Runs after push succeeds (post-merge, not in commit)
  - Creates fresh `vault-bundle.xml` in `.repomix-bundles/`
  - Non-blocking: publish completes even if bundle fails (with warning)
- `/repomix status` shows bundle freshness
- `/repomix bundle --vault` can manually refresh

---

## /e2e Integration

- When on a `/story` or `/usecase` segment, suggest `/e2e` workflow
- Test-related branches integrate with E2E testing rules

---

## Plan Files Integration

- Claude plan files are tracked in collaboration branches
- Plan progress persists across conversations

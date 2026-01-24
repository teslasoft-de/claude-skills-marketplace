# Collaboration Dashboard

When Claude completes a task and asks "Is there anything else you'd like me to help with?", it MUST display an ASCII collaboration dashboard to guide the user through continuation options.

## Dashboard Format

```
╔══════════════════════════════════════════════════════════════════════════════╗
║                        COLLABORATION STATUS                                  ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  Repository: [repo-name]                                                     ║
║  Branch:     [current-branch]                                                ║
║  Status:     [uncommitted changes / clean]                                   ║
║  Progress:   [X commits on this branch]                                      ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  RECENT ACCOMPLISHMENTS                                                      ║
║  • [accomplishment 1]                                                        ║
║  • [accomplishment 2]                                                        ║
║  • [accomplishment 3]                                                        ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  CONTINUE THIS SESSION                                                       ║
║  ─────────────────────                                                       ║
║  [1] Save progress        → /collab save "message"                           ║
║  [2] Checkpoint & push    → /collab checkpoint "ready for review"            ║
║  [3] Publish to master    → /collab publish                                  ║
║  [4] Continue working     → [describe next task]                             ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  START NEW CONVERSATION                                                      ║
║  ─────────────────────────                                                   ║
║  Resume this branch:                                                         ║
║  → /collab resume [branch-name]                                              ║
║                                                                              ║
║  Start fresh with context:                                                   ║
║  → /teslasoft                                                                ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  LOADED SKILLS (copy-paste ready)                                            ║
║  ────────────────────────────────                                            ║
║                                                                              ║
║  /collab                                                                     ║
║    /collab status              Show current branch status                    ║
║    /collab save "msg"          Commit progress locally                       ║
║    /collab checkpoint "msg"    Commit + push for handoff                     ║
║    /collab publish             Merge to master, cleanup branch               ║
║    /collab resume <branch>     Resume existing collaboration                 ║
║    /collab list                List all collaboration branches               ║
║    /collab start <branch>      Start new collaboration branch                ║
║    /collab abandon             Delete current feature branch                 ║
║                                                                              ║
║  /teslasoft                                                                  ║
║    /teslasoft                  Load Teslasoft agenda context                 ║
║    /teslasoft update-agenda    Update skill from vault sources               ║
║    /teslasoft update-skills    Sync skills to global locations               ║
║                                                                              ║
║  /e2e                                                                        ║
║    /e2e                        Load E2E testing context                      ║
║    /e2e new-feature            Test-First Development (Rule 1)               ║
║    /e2e test-change            Progressive Testing (Rule 2)                  ║
║    /e2e refactor               Iterative Testing (Rule 3)                    ║
║    /e2e help                   Show Testing Rules reference                  ║
║                                                                              ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  SUGGESTED NEXT STEPS                                                        ║
║  ───────────────────                                                         ║
║  [Based on current project/goal, suggest 2-3 concrete next actions]          ║
║                                                                              ║
║  Copy-paste prompts:                                                         ║
║  ┌──────────────────────────────────────────────────────────────────────────┐║
║  │ /collab resume [branch] && /teslasoft                                    │║
║  │ [Suggested follow-up task based on context]                              │║
║  └──────────────────────────────────────────────────────────────────────────┘║
╚══════════════════════════════════════════════════════════════════════════════╝
```

---

## Dashboard Generation Rules

1. **Always show** when Claude asks "Is there anything else you'd like me to help with?" or similar closing questions
2. **Populate dynamically** from:
   - Current git status and branch info
   - Recent accomplishments from the session
   - Skills that were used/loaded during the session
   - Project context (linked goals, next actions)
3. **Include copy-paste ready prompts** for:
   - Resuming the collaboration in a new conversation
   - Common skill invocations with arguments
   - Suggested next tasks based on project state
4. **Customize skills section** based on which skills were actually loaded in the session
5. **Keep accomplishments concise** (3-5 bullet points max)

---

## Example Dashboard (Real Session)

```
╔══════════════════════════════════════════════════════════════════════════════╗
║                        COLLABORATION STATUS                                  ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  Repository: Teslasoft Vault                                                 ║
║  Branch:     project/P3/docs                                                 ║
║  Status:     Clean (all changes committed)                                   ║
║  Progress:   15 commits on this branch                                       ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  RECENT ACCOMPLISHMENTS                                                      ║
║  • Fixed 441 E2E tests across @awesome-nodes libraries                       ║
║  • Updated spec runners for ES module compatibility                          ║
║  • Completed MulticastDelegate subscription cleanup                          ║
║  • All 5 libraries now production-ready with full test coverage              ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  CONTINUE THIS SESSION                                                       ║
║  ─────────────────────                                                       ║
║  [1] Save progress        → /collab save "E2E milestone complete"            ║
║  [2] Checkpoint & push    → /collab checkpoint "441 tests passing"           ║
║  [3] Publish to master    → /collab publish                                  ║
║  [4] Continue working     → Add CSS styling for docs pages                   ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  START NEW CONVERSATION                                                      ║
║  ─────────────────────────                                                   ║
║  Resume this branch:                                                         ║
║  → /collab resume project/P3/docs                                            ║
║                                                                              ║
║  Start fresh with context:                                                   ║
║  → /teslasoft                                                                ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  LOADED SKILLS                                                               ║
║  ────────────────────────────────                                            ║
║  /collab status | save | checkpoint | publish | resume | list | start        ║
║  /teslasoft | update-agenda | update-skills                                  ║
║  /e2e | new-feature | test-change | refactor | help                          ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  SUGGESTED NEXT STEPS                                                        ║
║  ───────────────────                                                         ║
║  1. Publish E2E milestone: /collab publish                                   ║
║  2. Add CSS styling for docs pages                                           ║
║  3. Push website changes to production                                       ║
║                                                                              ║
║  Copy-paste prompt for new conversation:                                     ║
║  ┌──────────────────────────────────────────────────────────────────────────┐║
║  │ /collab resume project/P3/docs                                           │║
║  │ Continue with CSS styling for the @awesome-nodes docs pages              │║
║  └──────────────────────────────────────────────────────────────────────────┘║
╚══════════════════════════════════════════════════════════════════════════════╝
```

---

## Compact Dashboard Variant

For shorter sessions or simpler status updates, use a compact variant:

```
┌─────────────────────────────────────────────────────────────────┐
│ COLLAB: project/P3/docs │ Clean │ 15 commits                   │
├─────────────────────────────────────────────────────────────────┤
│ ✓ 441 E2E tests passing │ ✓ All libraries documented          │
├─────────────────────────────────────────────────────────────────┤
│ Continue: /collab publish                                       │
│ Resume:   /collab resume project/P3/docs && /teslasoft         │
│ Next:     Add CSS styling for docs pages                       │
└─────────────────────────────────────────────────────────────────┘
```
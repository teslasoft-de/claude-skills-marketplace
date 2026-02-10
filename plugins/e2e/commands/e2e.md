---
name: e2e
description: >
  E2E testing workflow with test-first development rules. Covers new features,
  test modifications, and refactoring. Framework-agnostic (Playwright/Cypress/Jest).

  Usage:
    /e2e                 - Load E2E testing context and rules
    /e2e new-feature     - Start new feature (test-first)
    /e2e test-change     - Modify existing tests (progressive)
    /e2e refactor        - Refactoring workflow (iterative)
    /e2e help            - Testing rules quick reference
    /e2e dashboard       - Test results dashboard
argument-hint: "[new-feature|test-change|refactor|help|dashboard]"
examples:
  - /e2e
  - /e2e new-feature
  - /e2e test-change
  - /e2e refactor
  - /e2e dashboard
---

# /e2e Command

E2E testing workflow with test-first development rules. Uses classic agile
terminology and framework-agnostic commands for Playwright, Cypress, or Jest.

## Usage

```
/e2e                       # Load E2E testing context and rules
/e2e new-feature           # Rule 1: Test-First for new features
/e2e test-change           # Rule 2: Progressive Testing for modifications
/e2e refactor              # Rule 3: Iterative Testing for refactoring
/e2e help                  # Quick reference of testing rules
/e2e dashboard             # View test results dashboard
```

## Arguments

- *(none)*: Load E2E testing context with all rules
- `new-feature`: Start test-first workflow (write tests before implementation)
- `test-change`: Start progressive testing workflow (modify tests incrementally)
- `refactor`: Start iterative testing workflow (verify at each step)
- `help`: Show testing rules quick reference
- `dashboard`: View test results and coverage dashboard

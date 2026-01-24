# E2E Testing Plugin

E2E testing workflow with test-first development rules for Claude agents.

## Overview

The E2E plugin injects structured testing workflows using classic agile terminology (user story, use-case, test case). It provides framework-agnostic commands that work with Playwright, Cypress, Jest, or any testing framework.

## Features

- **Test-First Development**: Write tests before implementation
- **Progressive Testing**: Run tests at increasing scope levels
- **Iterative Testing**: Focused testing during refactoring
- **Framework-Agnostic**: Works with any E2E testing framework
- **TodoWrite Integration**: Track testing progress with structured todos

## Installation

```bash
# Clone the marketplace
git clone https://github.com/teslasoft-de/claude-skills-marketplace.git

# Copy plugin to your Claude skills directory
cp -r plugins/e2e ~/.claude/plugins/
```

## Usage

### Commands

| Command | Action |
|---------|--------|
| `/e2e` | Load E2E testing context and rules |
| `/e2e new-feature` | Start new feature workflow (Rule 1: Test-First) |
| `/e2e test-change` | Start test modification workflow (Rule 2: Progressive) |
| `/e2e refactor` | Start refactoring workflow (Rule 3: Iterative) |
| `/e2e dashboard` | Show E2E test results dashboard |
| `/e2e help` | Show testing rules quick reference |

## The Three Rules

### Rule 1: Test-First Development (New Features)

> When you build something new, create e2e tests in advance before you start with the feature implementation.

**Workflow:**
1. Define user story and use-cases
2. Write test cases BEFORE any implementation
3. Run tests (expect RED - failures)
4. Implement feature code
5. Run tests until GREEN (all pass)
6. Run component suite
7. Run full app suite

### Rule 2: Progressive Testing (Test Changes)

> When you change something inside a test, run only this test. After that, run the component test suite. Only when it does not fail, run the whole app suite.

**Levels:**
```
Single Test -> Component Suite -> App Suite
     |              |              |
   Fastest      Moderate      Complete
```

### Rule 3: Iterative Testing (Refactoring)

> When you refactor a component, run only the affected feature tests until all features are completely refactored and working. Then run the whole app test suite.

**Workflow:**
1. Identify all affected use-cases/features
2. Run affected feature tests ONLY
3. Refactor incrementally
4. Repeat until feature tests pass
5. Move to next affected feature
6. Full app suite ONLY when ALL features pass

## Agile Terminology

| Term | Definition | Example |
|------|------------|---------|
| **User Story** | Feature from user perspective | "As a user, I can log in" |
| **Use-Case** | Specific scenario within a story | "Valid credentials", "Invalid password" |
| **Test Case** | Individual test implementation | `test_login_with_valid_credentials()` |

### Hierarchy

```
User Story
  |-- Use-Case 1
  |     |-- Test Case 1.1
  |     +-- Test Case 1.2
  +-- Use-Case 2
        +-- Test Case 2.1
```

## Framework Commands

| Generic Command | Playwright | Cypress | Jest |
|----------------|------------|---------|------|
| Run single test | `npx playwright test [file]` | `npx cypress run --spec [file]` | `npm test -- [file]` |
| Run component suite | `npx playwright test [folder]` | `npx cypress run --spec [folder]/**` | `npm test -- [folder]` |
| Run full app suite | `npx playwright test` | `npx cypress run` | `npm test` |

## License

MIT License - See LICENSE for details.

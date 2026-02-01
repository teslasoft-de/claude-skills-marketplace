# E2E Testing Rules

## Rule 1: New Feature Development (Test-First)

> When you build something new, create e2e tests in advance before you start with the feature implementation.

**Workflow:**
1. Define user story and use-cases
2. Write test cases for each use-case BEFORE any implementation
3. Run tests → expect RED (failures)
4. Implement feature code
5. Run tests → work until GREEN (all pass)
6. Run component test suite
7. Run full app test suite

## Rule 2: Test Modification (Progressive Testing)

> When you change something inside a test, run only this test. After that, run the component test suite. Only when it does not fail, run the whole app suite.

**Workflow:**
1. Modify the specific test
2. Run ONLY that single test
3. If passes → run component test suite
4. If component passes → run full app test suite
5. If ANY step fails → fix before proceeding

## Rule 3: Component Refactoring (Iterative Testing)

> When you refactor a component, run only the affected feature tests until all features are completely refactored and working. Then run the whole app test suite.

**Workflow:**
1. Identify all affected use-cases/features
2. Run affected feature tests ONLY
3. Refactor incrementally
4. Repeat until feature tests pass
5. Move to next affected feature
6. ONLY when ALL features pass → run full app suite

# Agile Terminology & Commands

## Agile Terminology

| Term | Definition | Example |
|------|------------|---------|
| **User Story** | Feature from user perspective | "As a user, I can log in to my account" |
| **Use-Case** | Specific scenario within a story | "Valid credentials", "Invalid password" |
| **Test Case** | Individual test implementation | `test_login_with_valid_credentials()` |

### Hierarchy
```
User Story
├── Use-Case 1
│   ├── Test Case 1.1
│   └── Test Case 1.2
└── Use-Case 2
    └── Test Case 2.1
```

## Testing Commands (Framework-Agnostic)

The skill uses generic commands. Replace with your framework's equivalents:

| Generic Command | Playwright | Cypress | Jest |
|----------------|------------|---------|------|
| Run single test | `npx playwright test [file]` | `npx cypress run --spec [file]` | `npm test -- [file]` |
| Run component suite | `npx playwright test [folder]` | `npx cypress run --spec [folder]/**` | `npm test -- [folder]` |
| Run full app suite | `npx playwright test` | `npx cypress run` | `npm test` |

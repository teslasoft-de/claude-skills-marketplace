---
name: auth-pattern
description: >
  Scaffold enterprise authentication and authorization patterns. JWT auth,
  role-based access control, realm-based permissions, session management.

  Usage:
    /auth-pattern        - Load auth pattern context and scaffolding
argument-hint: ""
examples:
  - /auth-pattern
---

# /auth-pattern Command

Production-tested authentication and authorization patterns from IoT Admin
Backend. Covers JWT, RBAC, realm-based permissions, and session management.

## Usage

```
/auth-pattern              # Load auth pattern context and start scaffolding
```

## Behavior

1. Choose auth pattern (JWT + Realms recommended)
2. Implement session state machine
3. Add auth interceptor for HTTP calls
4. Define realms and roles
5. Add route guards for protected pages

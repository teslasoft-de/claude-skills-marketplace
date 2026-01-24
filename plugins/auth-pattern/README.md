# Auth Pattern Plugin

Enterprise authentication and authorization patterns for Claude Code agents.

## Overview

This plugin provides production-tested authentication and authorization patterns extracted from real-world enterprise applications. It includes realm-based RBAC, JWT handling, session state machines, and route guards.

## Installation

### Via Claude Skills Marketplace

```bash
claude plugin install auth-pattern
```

### Manual Installation

1. Copy the `skills/auth-pattern/` directory to your project's `.claude/skills/` folder
2. The skill will be automatically available in Claude Code sessions

## Usage

Invoke the skill when implementing authentication:

```
/auth-pattern
```

Or trigger naturally with phrases like:
- "implement authentication"
- "add authorization"
- "role-based access"
- "JWT authentication"
- "session management"

## Features

### Core Patterns

1. **Realm-Based Authorization** - 3-tier hierarchy (ADMIN > EDIT > READ) per resource
2. **Session State Machine** - Type-safe state transitions (Disconnected / Connected)
3. **Auth Interceptor** - Automatic token injection + 401 handling with refresh queue
4. **Route Guards** - Declarative realm/role protection for routes
5. **JWT Token Handling** - Parsing, expiration checking, role extraction

### When to Use

- Implementing JWT-based authentication
- Adding role-based access control (RBAC)
- Building realm-based permission systems
- Creating session state management
- Adding auth interceptors for API calls

### When NOT to Use

- Simple API key authentication (no roles needed)
- OAuth-only flows (use OAuth libraries instead)
- Serverless/stateless auth (no session needed)

## Quick Start

1. Choose auth pattern (JWT + Realms recommended)
2. Implement session state machine
3. Add auth interceptor for HTTP calls
4. Define realms and roles
5. Add route guards for protected pages
6. Test with positive/negative auth scenarios

## Framework Support

- **Angular**: HttpInterceptor, CanActivate guards
- **React**: axios interceptors, ProtectedRoute components
- **Vue**: axios interceptors, Vue Router beforeEach guards

## References

The plugin includes detailed reference documentation:

- `references/realm-authorization.md` - Deep dive on realm-based RBAC
- `references/jwt-best-practices.md` - JWT security guidelines

## License

MIT License - See repository for details.

## Author

Teslasoft (contact@teslasoft.de)

---

*Source: IoT Admin Backend patterns*

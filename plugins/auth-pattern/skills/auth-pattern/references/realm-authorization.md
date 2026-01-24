# Realm Authorization Deep Dive

Why realm-based authorization is superior to flat RBAC for enterprise applications.

---

## The Problem with Flat RBAC

Traditional RBAC assigns global roles to users:

```
User: alice
Roles: [admin, editor, viewer]
```

**Issues:**
1. **Role explosion**: New resources require new roles (admin_users, admin_devices, ...)
2. **Coarse granularity**: Admin for one resource = admin for all?
3. **Complex policies**: "Alice can edit users but only view devices" requires custom logic
4. **Maintenance burden**: Adding resources means updating all role definitions

---

## Realm-Based Solution

Assign roles **per resource (realm)**:

```
User: alice
Realms:
  - { id: 'users', roles: ['admin'] }      # Full access to users
  - { id: 'devices', roles: ['read'] }     # View-only for devices
  - { id: 'reports', roles: ['edit'] }     # Can generate reports
```

**Benefits:**
1. **No role explosion**: Same 3 roles (admin, edit, read) for all realms
2. **Fine granularity**: Different access per resource
3. **Simple policies**: Just check realm + role
4. **Easy scaling**: New realms use existing role set

---

## The 3-Tier Hierarchy

```
      ┌─────────┐
      │  ADMIN  │  Full control: configure, delete, manage access
      └────┬────┘
           │
      ┌────┴────┐
      │  EDIT   │  Modify: create, update, delete
      └────┬────┘
           │
      ┌────┴────┐
      │  READ   │  View: list, get details
      └─────────┘
```

**Hierarchy rules:**
- ADMIN implies EDIT
- EDIT implies READ
- Checking for READ passes if user has EDIT or ADMIN

---

## Implementation Patterns

### Pattern 1: Hierarchical Check

```typescript
const roleHierarchy = {
  [RealmRole.ADMIN]: [RealmRole.ADMIN, RealmRole.EDIT, RealmRole.READ],
  [RealmRole.EDIT]: [RealmRole.EDIT, RealmRole.READ],
  [RealmRole.READ]: [RealmRole.READ]
};

function hasRole(userRealms: Realm[], realmId: string, requiredRole: RealmRole): boolean {
  const realm = userRealms.find(r => r.id === realmId);
  if (!realm) return false;

  // Check if any user role satisfies the requirement
  for (const userRole of realm.roles) {
    if (roleHierarchy[userRole].includes(requiredRole)) {
      return true;
    }
  }

  return false;
}
```

### Pattern 2: Realm Guard Factory

```typescript
function realmGuard(realmId: string, minRole: RealmRole) {
  return (context: AuthContext): boolean => {
    return hasRole(context.user.realms, realmId, minRole);
  };
}

// Usage
const canEditUsers = realmGuard('users', RealmRole.EDIT);
const canViewDevices = realmGuard('devices', RealmRole.READ);
const canAdminSettings = realmGuard('settings', RealmRole.ADMIN);
```

### Pattern 3: Decorator-Based (TypeScript)

```typescript
function RequireRealm(realmId: string, role: RealmRole) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;

    descriptor.value = function (...args: any[]) {
      const context = this.authContext; // Assume injected
      if (!hasRole(context.user.realms, realmId, role)) {
        throw new UnauthorizedError(`Requires ${role} access to ${realmId}`);
      }
      return originalMethod.apply(this, args);
    };

    return descriptor;
  };
}

// Usage
class UserService {
  @RequireRealm('users', RealmRole.EDIT)
  createUser(data: UserData): User {
    // Only executes if user has EDIT or ADMIN on 'users' realm
  }
}
```

---

## Realm Assignment Strategies

### Strategy 1: Direct Assignment

Assign realms directly to users:

```json
{
  "userId": "alice",
  "realms": [
    { "id": "users", "roles": ["admin"] },
    { "id": "devices", "roles": ["read"] }
  ]
}
```

**Best for**: Small teams, simple hierarchies

### Strategy 2: Group-Based

Assign realms to groups, users inherit from groups:

```json
{
  "groups": [
    {
      "id": "device-managers",
      "realms": [{ "id": "devices", "roles": ["admin"] }]
    }
  ],
  "users": [
    {
      "userId": "alice",
      "groups": ["device-managers"],
      "additionalRealms": [{ "id": "users", "roles": ["read"] }]
    }
  ]
}
```

**Best for**: Larger teams, common role patterns

### Strategy 3: Hierarchical Inheritance

Realms can inherit from parent realms:

```
organization (realm)
├── department-a (inherits from organization)
│   ├── team-1 (inherits from department-a)
│   └── team-2
└── department-b
```

**Best for**: Multi-tenant, organizational hierarchies

---

## Common Realms by Domain

### Admin Backends

| Realm | Purpose | Typical Roles |
|-------|---------|---------------|
| `users` | User management | admin, edit |
| `roles` | Role management | admin only |
| `groups` | Group management | admin, edit |
| `audit` | Audit logs | admin, read |
| `settings` | System settings | admin |

### E-Commerce

| Realm | Purpose | Typical Roles |
|-------|---------|---------------|
| `products` | Product catalog | admin, edit, read |
| `orders` | Order management | admin, edit, read |
| `customers` | Customer data | admin, edit, read |
| `inventory` | Stock management | admin, edit |
| `reports` | Sales reports | admin, read |

### IoT Platforms

| Realm | Purpose | Typical Roles |
|-------|---------|---------------|
| `devices` | Device management | admin, edit, read |
| `firmware` | Firmware updates | admin, edit |
| `telemetry` | Sensor data | read |
| `alerts` | Alert configuration | admin, edit |
| `dashboards` | Dashboard access | edit, read |

---

## API Design for Realms

### Endpoint: Get User Realms

```http
GET /api/users/{userId}/realms
Authorization: Bearer {token}

Response:
{
  "userId": "alice",
  "realms": [
    { "id": "users", "name": "User Management", "roles": ["admin"] },
    { "id": "devices", "name": "Device Management", "roles": ["read"] }
  ]
}
```

### Endpoint: Check Permission

```http
GET /api/permissions/check?realm=users&role=edit
Authorization: Bearer {token}

Response:
{
  "allowed": true,
  "reason": "User has 'admin' role on 'users' realm (includes 'edit')"
}
```

### Endpoint: Assign Realm

```http
POST /api/users/{userId}/realms
Authorization: Bearer {token}
Content-Type: application/json

{
  "realmId": "devices",
  "roles": ["edit"]
}

Response:
{
  "userId": "alice",
  "realm": { "id": "devices", "roles": ["edit"] },
  "assigned": true
}
```

---

## Security Considerations

1. **Server-side validation**: Always check realms server-side; client checks are UX only
2. **Token claims**: Include realms in JWT for stateless checks, but verify against DB for sensitive ops
3. **Audit logging**: Log all realm assignments and permission checks
4. **Least privilege**: Start with READ, grant EDIT/ADMIN only when needed
5. **Realm isolation**: Ensure cross-realm access is explicit, never implicit

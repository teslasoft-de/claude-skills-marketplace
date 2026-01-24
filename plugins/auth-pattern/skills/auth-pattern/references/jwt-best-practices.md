# JWT Best Practices for Auth Patterns

Security and implementation guidelines for JWT-based authentication.

---

## Token Structure

### Standard Claims

| Claim | Purpose | Example |
|-------|---------|---------|
| `sub` | Subject (user ID) | `"user-123"` |
| `iss` | Issuer | `"auth.example.com"` |
| `aud` | Audience | `"api.example.com"` |
| `exp` | Expiration time (seconds) | `1706102400` |
| `iat` | Issued at (seconds) | `1706098800` |
| `nbf` | Not before (seconds) | `1706098800` |
| `jti` | JWT ID (unique) | `"abc-123-def"` |

### Custom Claims for Realm Auth

```json
{
  "sub": "user-123",
  "exp": 1706102400,
  "iat": 1706098800,
  "realms": [
    { "id": "users", "roles": ["admin"] },
    { "id": "devices", "roles": ["read"] }
  ],
  "email": "alice@example.com",
  "name": "Alice"
}
```

---

## Token Lifetimes

### Access Token
- **Duration**: 15-60 minutes
- **Rationale**: Short-lived reduces risk if compromised
- **Storage**: Memory only (not localStorage)

### Refresh Token
- **Duration**: 7-30 days
- **Rationale**: Longer for UX, but with rotation
- **Storage**: HttpOnly cookie or secure storage

### Recommended Flow

```
1. Login → Access (15min) + Refresh (7d)
2. Access expires → Use refresh to get new access
3. Refresh at 80% of access lifetime (proactive)
4. Refresh token rotates on each use
5. All tokens revoked on logout
```

---

## Token Storage Security

### Browser Applications

| Storage | XSS Risk | CSRF Risk | Recommendation |
|---------|----------|-----------|----------------|
| localStorage | HIGH | None | AVOID |
| sessionStorage | HIGH | None | AVOID |
| Memory (variable) | None | None | ACCESS TOKEN |
| HttpOnly Cookie | None | HIGH | REFRESH TOKEN (with CSRF protection) |

### Best Practice

```typescript
// Access token in memory
class TokenStore {
  private accessToken: string | null = null;

  setAccessToken(token: string): void {
    this.accessToken = token;
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  clearAccessToken(): void {
    this.accessToken = null;
  }
}

// Refresh token in HttpOnly cookie (set by server)
// Response header: Set-Cookie: refresh_token=xyz; HttpOnly; Secure; SameSite=Strict
```

---

## Token Refresh Strategy

### Proactive Refresh

Refresh before expiration to avoid failed requests:

```typescript
class TokenRefresher {
  private refreshThreshold = 0.8; // Refresh at 80% of lifetime

  scheduleRefresh(accessToken: string): void {
    const token = WebToken.parse(accessToken);
    const lifetime = token.expiresIn();
    const refreshAt = lifetime * this.refreshThreshold;

    setTimeout(() => this.refresh(), refreshAt);
  }

  private async refresh(): Promise<void> {
    try {
      const newTokens = await authService.refresh();
      tokenStore.setAccessToken(newTokens.accessToken);
      this.scheduleRefresh(newTokens.accessToken);
    } catch (error) {
      session.disconnect();
    }
  }
}
```

### Refresh Token Rotation

Each refresh invalidates the old refresh token:

```
Request:  POST /auth/refresh { refresh_token: "old-token" }
Response: { access_token: "new-access", refresh_token: "new-refresh" }
Server:   Invalidate "old-token", store "new-refresh"
```

**Benefits:**
- Detects token theft (old token fails)
- Limits exposure window
- Enables revocation

---

## Validation Checklist

### Client-Side (UX only)

```typescript
function isTokenValid(token: string): boolean {
  try {
    const parsed = WebToken.parse(token);
    return !parsed.isExpired();
  } catch {
    return false;
  }
}
```

### Server-Side (Required)

1. **Signature verification**: Verify with secret/public key
2. **Expiration check**: `exp` > current time
3. **Issuer validation**: `iss` matches expected issuer
4. **Audience validation**: `aud` includes this service
5. **Not before check**: `nbf` <= current time (if present)
6. **Revocation check**: Token not in revocation list (for sensitive ops)

---

## Common Vulnerabilities

### 1. Algorithm Confusion

**Attack**: Change `alg` header from RS256 to HS256, sign with public key.

**Prevention**:
```typescript
// Always specify expected algorithm
jwt.verify(token, publicKey, { algorithms: ['RS256'] });
```

### 2. Token Leakage

**Attack**: Token exposed via logs, URLs, or error messages.

**Prevention**:
- Never log tokens
- Never include tokens in URLs
- Sanitize error responses

### 3. Insufficient Expiration

**Attack**: Long-lived tokens increase risk window.

**Prevention**:
- Access tokens: 15-60 minutes
- Refresh tokens: 7-30 days with rotation
- Support immediate revocation for sensitive accounts

### 4. Missing Audience Validation

**Attack**: Token for Service A used on Service B.

**Prevention**:
```typescript
// Validate audience
if (!token.aud.includes('api.myservice.com')) {
  throw new InvalidTokenError('Token not intended for this service');
}
```

---

## Implementation Template

### Token Service

```typescript
class TokenService {
  private readonly accessTokenSecret: string;
  private readonly refreshTokenSecret: string;
  private readonly issuer: string;

  generateTokens(user: User): AuthTokens {
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    return {
      accessToken,
      refreshToken,
      expiresIn: 900, // 15 minutes
      tokenType: 'Bearer'
    };
  }

  private generateAccessToken(user: User): string {
    const payload = {
      sub: user.id,
      email: user.email,
      realms: user.realms,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 900 // 15 min
    };

    return jwt.sign(payload, this.accessTokenSecret, {
      algorithm: 'HS256',
      issuer: this.issuer,
      audience: 'api.example.com'
    });
  }

  verifyAccessToken(token: string): TokenPayload {
    return jwt.verify(token, this.accessTokenSecret, {
      algorithms: ['HS256'],
      issuer: this.issuer,
      audience: 'api.example.com'
    });
  }
}
```

---

## Debugging Tips

### Decode Token (Don't Verify)

```bash
# Base64 decode header and payload
echo "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9" | base64 -d
# Output: {"alg":"HS256","typ":"JWT"}
```

### Check Expiration

```typescript
const token = WebToken.parse(accessToken);
console.log('Expires:', new Date(token.payload.exp * 1000));
console.log('Remaining:', token.expiresIn() / 1000, 'seconds');
```

### Online Tools (Development Only)

- jwt.io - Decode and verify tokens
- jwt.ms - Microsoft's decoder

**Warning**: Never paste production tokens into online tools.

# Jarvis Commands Reference

## Shared Commands (All Roles)

### `/jarvis` / `/jarvis status`

Quick system status brief.

**Sources:** `coordination/jarvis/state.json`, `/jarvis/alerts` endpoint

**Output format:**
```markdown
### Jarvis Status

| Services | Inbox | Branch | Telemetry | Alerts |
|----------|-------|--------|-----------|--------|
| 2/3 up | 14 items | project/P31 | 127 events | 1xP1 |

> **[P1]:** RC Watcher is down -> `pnpm rc:watcher`
```

**Freshness:** Uses cached state if < 2 minutes old. Forces collection otherwise.

---

### `/jarvis alerts`

List all unresolved alerts sorted by priority.

**Source:** `GET http://localhost:3737/jarvis/alerts`
**Fallback:** Query SQLite `alerts` table (`getUnresolvedAlerts()`), or use cached state.json `alerts` field

**Output format:**
```markdown
| ID | Priority | Message | Suggested Fix | Age |
|----|----------|---------|---------------|-----|
| alert-002 | P0 | Policy violation | Review telemetry | 5m |
| alert-001 | P1 | RC Watcher down | pnpm rc:watcher | 10m |
```

**Actions:** Offer resolution via AskUserQuestion for each alert.

---

### `/jarvis alerts resolve <id>`

Mark a specific alert as resolved.

**Endpoint:** `POST http://localhost:3737/jarvis/alerts/<id>/resolve`
**Response:** `{ resolved: true, alert: { ... } }`

---

### `/jarvis query <question>`

Answer an ad-hoc question about vault state.

**Examples:**
- `/jarvis query "how many policy warnings today?"`
- `/jarvis query "is the commit organizer active?"`
- `/jarvis query "what's the error rate?"`

**Strategy:**
1. Check if answer is directly in state.json fields
2. If not, forward to drone query endpoint: `POST /jarvis/query`
3. If drone down, answer from state.json best-effort

---

### `/jarvis collect`

Force an immediate Jarvis collection cycle.

**Endpoint:** `POST http://localhost:3737/jarvis/collect`
**Duration:** 7-30s depending on Ollama availability
**Response:** Full state.json contents

---

### `/jarvis health`

Detailed service health breakdown.

**Source:** state.json `services` field + live health checks

**Output format:**
```markdown
### Service Health

| Service | Status | Details |
|---------|--------|---------|
| Drone | UP | commit_organizer: enabled, buffer: 24, autoStage: on |
| RC Watcher | DOWN | Port 27141 not responding |
| Plugin | BUILT | main.js 306KB, last build: 2026-02-07 |
```

---

## Nikola-Only Commands

### `/jarvis dashboard`

Returns full state object for dashboard rendering. The dashboard skill
reads this instead of doing its own multi-file collection.

**Source:** `coordination/jarvis/state.json`
**Returns:** Complete state object (services, inbox, git, telemetry, threads, agents, alerts)

---

### `/jarvis monitor`

Check the sidecar monitoring loop status.

**Endpoint:** `GET http://localhost:3737/jarvis/monitor`
**Response:**
```json
{
  "running": true,
  "interval": 60000,
  "lastRun": "2026-02-07T10:05:00Z",
  "lastDuration": 6823
}
```

---

### `/jarvis policies` (Nikola, Architect)

Policy compliance report from telemetry data.

**Source:** state.json `telemetry.policy_warnings` + `telemetry.event_counts.POLICY_BLOCK`

**Output format:**
```markdown
### Policy Compliance

| Policy | Type | Count | Severity |
|--------|------|-------|----------|
| VOP-001 | WARN | 12 | Medium |
| HAW-001 | WARN | 1 | Low |
| GIT-006 | BLOCK | 1 | High |

**Error rate:** 0.8%
**POLICY_BLOCK events:** 1
```

---

## HTTP Endpoints Reference

All endpoints are served by the Drone sidecar at `http://localhost:3737`.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/jarvis/status` | GET | Latest state.json |
| `/jarvis/alerts` | GET | Unresolved alerts array |
| `/jarvis/alerts/:id/resolve` | POST | Mark alert resolved |
| `/jarvis/query` | POST | Ad-hoc question `{ question: "..." }` |
| `/jarvis/collect` | POST | Force collection cycle |
| `/jarvis/monitor` | GET | Monitor loop status |
| `/jarvis/monitor/start` | POST | Start monitoring loop |
| `/jarvis/monitor/stop` | POST | Stop monitoring loop |

## pnpm Scripts

```bash
pnpm jarvis:status      # GET /jarvis/status
pnpm jarvis:alerts      # GET /jarvis/alerts
pnpm jarvis:collect     # POST /jarvis/collect
pnpm jarvis:monitor     # GET /jarvis/monitor
```

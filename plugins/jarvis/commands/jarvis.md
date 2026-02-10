---
name: jarvis
description: >
  AI assistant layer for the Teslasoft harness. Reads pre-collected state,
  surfaces alerts, answers queries, and provides instant dashboard data.

  Usage:
    /jarvis              - Brief status overview
    /jarvis status       - Same as /jarvis
    /jarvis alerts       - Show unresolved alerts by priority
    /jarvis reviews      - Pending reviews filtered by role
    /jarvis process      - Execute role-based review pipeline
    /jarvis collect      - Force fresh data collection
    /jarvis health       - Service health check
    /jarvis query <q>    - Ad-hoc question from state data
argument-hint: "[status|alerts|reviews|process|collect|health|query <question>]"
examples:
  - /jarvis
  - /jarvis status
  - /jarvis alerts
  - /jarvis reviews
  - /jarvis process
  - /jarvis process --dry-run
  - /jarvis collect
  - /jarvis health
  - /jarvis query "how many tests passed?"
---

# /jarvis Command

AI assistant layer for the Teslasoft harness. Reads pre-collected state from the
Drone sidecar, surfaces alerts, answers ad-hoc queries, and provides instant
dashboard data.

## Usage

```
/jarvis                          # Brief status overview
/jarvis status                   # Same as /jarvis
/jarvis alerts                   # Unresolved alerts by priority
/jarvis alerts resolve <id>      # Resolve a specific alert
/jarvis reviews                  # Pending reviews for current role
/jarvis process                  # Execute review pipeline
/jarvis process --dry-run        # Preview without modifying files
/jarvis collect                  # Force fresh data collection
/jarvis health                   # Detailed service health
/jarvis query <question>         # Ad-hoc question from state data
/jarvis dashboard                # Full state for dashboard (Nikola)
/jarvis monitor                  # Sidecar monitoring status (Nikola)
/jarvis policies                 # Policy compliance report (Nikola)
```

## Arguments

- *(none)*: Show brief status overview
- `status`: Same as no argument
- `alerts`: List unresolved alerts sorted by priority (P0 first)
- `alerts resolve <id>`: Mark an alert as resolved
- `reviews`: Show pending review queue filtered by current role
- `process`: Trigger role-based review processing pipeline
- `collect`: Force an immediate Jarvis collection cycle
- `health`: Detailed breakdown of drone, RC watcher, and plugin services
- `query <question>`: Ask an ad-hoc question answered from state.json
- `dashboard`: Full state object for dashboard rendering (Nikola only)
- `monitor`: Check sidecar monitoring loop status (Nikola only)
- `policies`: Policy compliance report from telemetry (Nikola/Architect)

## Behavior

When invoked, the command reads `coordination/jarvis/state.json` and/or calls
the Drone HTTP API at `http://localhost:3737/jarvis/*` to retrieve current state.

Falls back to cached state.json or direct tool checks when the Drone is offline.

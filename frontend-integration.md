# Frontend Integration for Stats

This guide explains how to surface the new platform statistics in the frontend.

## What changed
- Authentications are now counted per identity (stored in MongoDB) via the login flow in [src/controllers/auth.controller.js](src/controllers/auth.controller.js).
- Active login challenges are exposed from the in-memory challenge map in [src/services/crypto.service.js](src/services/crypto.service.js).
- A stats endpoint aggregates totals in [src/controllers/stats.controller.js](src/controllers/stats.controller.js) via [src/routes/stats.routes.js](src/routes/stats.routes.js) and is mounted in [src/app.js](src/app.js) at `/api/stats`.

## Stats endpoint
- Method: GET
- URL: `/api/stats`
- Success response shape:

```json
{
  "success": true,
  "stats": {
    "totalIdentities": 42,
    "totalAuthentications": 128,
    "activeChallenges": 3
  }
}
```

## Example fetch (frontend)
```javascript
async function loadStats(baseUrl = "/api") {
  const res = await fetch(`${baseUrl}/stats`);
  if (!res.ok) throw new Error("Failed to load stats");
  const { stats } = await res.json();
  return stats; // { totalIdentities, totalAuthentications, activeChallenges }
}
```

### Rendering suggestions
- Display the three metrics together (cards or small grid): total identities, total authentications, active challenges.
- Refresh on an interval (e.g., 10–30s) if you want live challenge activity; otherwise fetch on page load.
- Handle loading/error states since the endpoint returns 500 on server issues.

## Auth flow note
- No frontend changes are needed to count authentications. When `verifyAuth` succeeds, `authCount` increments automatically before the JWT is issued. If you show login success counts per DID elsewhere, read them from the identity record payload you already fetch (or add a dedicated endpoint if needed).

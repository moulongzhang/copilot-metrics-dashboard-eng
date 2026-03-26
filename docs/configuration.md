# Configuration

## Environment Variables

All variables are read at server startup in `src/lib/config.ts`. Variables prefixed with `NEXT_PUBLIC_` are also available in the browser.

| Variable | Required | Default | Description |
|---|---|---|---|
| `GITHUB_TOKEN` | **Yes** | `""` | Personal access token (or GitHub App installation token) with `read:org` and Copilot metrics read permissions |
| `ORG_NAME` | No | `octodemo` | GitHub organization slug used for org-level and user-level API calls |
| `ENTERPRISE_SLUG` | No | `octodemo` | GitHub enterprise slug used for enterprise-level API calls |
| `CACHE_TTL_SECONDS` | No | `3600` | Lifetime (in seconds) of each cached API response |
| `COPILOT_CLI_PATH` | No | auto-detected | Absolute path to the `copilot` CLI binary used by the Copilot SDK. Falls back to `node_modules/.bin/copilot`, then SDK self-resolution |

> **Note:** The Settings page (`/settings`) reads `NEXT_PUBLIC_ORG_NAME` and `NEXT_PUBLIC_ENTERPRISE_SLUG` to display configuration values in the browser. Set these to the same values as `ORG_NAME` and `ENTERPRISE_SLUG` if you want them visible in the UI.

---

## Runtime Config Object

`src/lib/config.ts` exports a `config` object and a `getHeaders()` helper:

```ts
export const config = {
  githubToken: process.env.GITHUB_TOKEN || "",
  orgName: process.env.ORG_NAME || "octodemo",
  enterpriseSlug: process.env.ENTERPRISE_SLUG || "octodemo",
  cacheTtlSeconds: parseInt(process.env.CACHE_TTL_SECONDS || "3600", 10),
  apiVersion: "2026-03-10",           // pinned GitHub API version
  apiBaseUrl: "https://api.github.com",
};

export function getHeaders(): Record<string, string>;
// Returns: Accept, Authorization (Bearer), X-GitHub-Api-Version
```

---

## Local Development Setup

1. Copy `.env.example` to `.env.local` (or create it manually):

   ```env
   GITHUB_TOKEN=ghp_yourTokenHere
   ORG_NAME=your-org
   ENTERPRISE_SLUG=your-enterprise
   NEXT_PUBLIC_ORG_NAME=your-org
   NEXT_PUBLIC_ENTERPRISE_SLUG=your-enterprise
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

---

## Cache Management

The in-memory cache can be inspected and cleared at runtime via the `/settings` page or directly via the API:

```bash
# View cache stats
curl http://localhost:3000/api/cache

# Clear all cached data
curl -X DELETE http://localhost:3000/api/cache
```

Note: the cache is **process-local** — it is lost on server restart and is not shared across multiple instances.

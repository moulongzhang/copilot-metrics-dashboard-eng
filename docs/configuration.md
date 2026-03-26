# Configuration

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `GITHUB_TOKEN` | **Yes** | `""` | Personal access token (or GitHub App installation token) used for all GitHub API calls. Must have `read:org` + Copilot metrics scopes. |
| `ORG_NAME` | No | `octodemo` | GitHub organisation slug used for org and user metric endpoints. |
| `ENTERPRISE_SLUG` | No | `octodemo` | GitHub enterprise slug used for enterprise metric endpoints. |
| `CACHE_TTL_SECONDS` | No | `3600` | How long (in seconds) API responses are retained in the in-memory cache before being evicted. |
| `COPILOT_CLI_PATH` | No | — | Absolute path to the `copilot` CLI binary. The chat module falls back to `node_modules/.bin/copilot`, then lets the SDK resolve it automatically. |
| `NEXT_PUBLIC_ORG_NAME` | No | `octodemo` | Displayed on the Settings page. Should match `ORG_NAME`. |
| `NEXT_PUBLIC_ENTERPRISE_SLUG` | No | `octodemo` | Displayed on the Settings page. Should match `ENTERPRISE_SLUG`. |

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Create a `.env.local` file in the project root:

```dotenv
GITHUB_TOKEN=ghp_your_token_here
ORG_NAME=your-org
ENTERPRISE_SLUG=your-enterprise
CACHE_TTL_SECONDS=3600

# Must match the server-side values
NEXT_PUBLIC_ORG_NAME=your-org
NEXT_PUBLIC_ENTERPRISE_SLUG=your-enterprise
```

### 3. Run in development

```bash
npm run dev
```

The application starts on `http://localhost:3000`.

### 4. Build for production

```bash
npm run build
npm start
```

## GitHub API Version

The application targets GitHub API version `2026-03-10` (set as the constant `config.apiVersion` in `src/lib/config.ts`). All requests include the `X-GitHub-Api-Version` header.

## Next.js Configuration

`next.config.ts` enables two options:

| Option | Value | Effect |
|---|---|---|
| `reactCompiler` | `true` | Enables the React 19 compiler (Babel plugin). |
| `serverExternalPackages` | `["@github/copilot-sdk", "@github/copilot"]` | Prevents bundling of the Copilot SDK on the server — required because the SDK spawns a child process. |

## Caching Behaviour

Responses from the GitHub API are stored in a singleton `MemoryCache` instance keyed by:

| Key pattern | Endpoint |
|---|---|
| `org-metrics-<org>-<day>` | Single-day org metrics |
| `org-metrics-28d-<org>` | 28-day org metrics |
| `ent-metrics-<slug>-<day>` | Single-day enterprise metrics |
| `ent-metrics-28d-<slug>` | 28-day enterprise metrics |
| `user-metrics-<org>-<day>` | Single-day user metrics |
| `user-metrics-28d-<org>` | 28-day user metrics |

Cache entries expire after `CACHE_TTL_SECONDS` (default 3600 s). The cache can be inspected and cleared at runtime via `GET /api/cache` and `DELETE /api/cache`, or through the **Settings** page in the UI.

> **Note:** The cache is in-process memory. It does not persist across server restarts and is not shared between multiple process instances.

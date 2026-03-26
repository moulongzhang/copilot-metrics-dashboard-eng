export const config = {
  githubToken: process.env.GITHUB_TOKEN || "",
  orgName: process.env.ORG_NAME || "octodemo",
  enterpriseSlug: process.env.ENTERPRISE_SLUG || "octodemo",
  cacheTtlSeconds: parseInt(process.env.CACHE_TTL_SECONDS || "3600", 10),
  apiVersion: "2026-03-10",
  apiBaseUrl: "https://api.github.com",
};

export function getHeaders(): Record<string, string> {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${config.githubToken}`,
    "X-GitHub-Api-Version": config.apiVersion,
  };
}

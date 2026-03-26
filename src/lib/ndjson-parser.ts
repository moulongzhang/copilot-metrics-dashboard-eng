/**
 * Parse NDJSON (newline-delimited JSON) text into an array of objects.
 */
export function parseNdjson<T>(text: string): T[] {
  return text
    .split("\n")
    .filter((line) => line.trim().length > 0)
    .map((line) => JSON.parse(line) as T);
}

/**
 * Download NDJSON from a URL and parse into typed records.
 */
export async function downloadAndParseNdjson<T>(url: string): Promise<T[]> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download NDJSON: ${response.status} ${response.statusText}`);
  }
  const text = await response.text();
  return parseNdjson<T>(text);
}

import { CopilotClient } from "@github/copilot-sdk";
import type { PermissionRequest, PermissionRequestResult, CopilotSession } from "@github/copilot-sdk";
import path from "path";
import { config } from "@/lib/config";
import { createChatTools } from "@/lib/chat-tools";
import { logToolExecution } from "@/lib/tool-logger";

// ─── Singleton CopilotClient ──────────────────────────────────────────

let clientInstance: CopilotClient | null = null;

function resolveCopilotCliPath(): string | undefined {
  // Prefer COPILOT_CLI_PATH env var
  if (process.env.COPILOT_CLI_PATH) return process.env.COPILOT_CLI_PATH;

  // Try the local node_modules bin (resolves correctly outside of bundler)
  try {
    const localCli = path.resolve(process.cwd(), "node_modules", ".bin", "copilot");
    const fs = require("fs");
    if (fs.existsSync(localCli)) return localCli;
  } catch { /* ignore */ }

  return undefined; // Let SDK try its own resolution
}

function getClient(): CopilotClient {
  if (!clientInstance) {
    const cliPath = resolveCopilotCliPath();
    clientInstance = new CopilotClient({
      ...(cliPath ? { cliPath } : {}),
      ...(config.githubToken
        ? { githubToken: config.githubToken }
        : { useLoggedInUser: true }),
    });
  }
  return clientInstance;
}

// ─── Session management ───────────────────────────────────────────────

const sessions = new Map<string, CopilotSession>();

// ─── Permission handler ───────────────────────────────────────────────

function restrictivePermissionHandler(request: PermissionRequest): PermissionRequestResult {
  if (request.kind === "custom-tool" || request.kind === "read") {
    return { kind: "approved" };
  }
  return { kind: "denied-by-rules", rules: [] };
}

// ─── Tool execution timing ────────────────────────────────────────────

const toolStartTimes = new Map<string, number>();

let latestUsage: {
  model?: string;
  inputTokens?: number;
  outputTokens?: number;
  cost?: number;
  premiumRequestsUsed?: number;
  premiumRequestsRemaining?: number;
  remainingPercentage?: number;
} | undefined;

// ─── System message ───────────────────────────────────────────────────

const SYSTEM_MESSAGE = `You are the Copilot Metrics Dashboard Assistant. You help users understand their organization's GitHub Copilot usage data. The organization is "octodemo". Use the provided tools to look up real metrics data when answering questions. Present data clearly, use tables or bullet points where helpful, and highlight notable trends or outliers.`;

// ─── sendChatMessage ──────────────────────────────────────────────────

const SESSION_CONFIG = {
  model: "claude-sonnet-4.6",
  onPermissionRequest: restrictivePermissionHandler,
  tools: createChatTools(),
  streaming: true,
  systemMessage: { mode: "replace" as const, content: SYSTEM_MESSAGE },
  infiniteSessions: { enabled: false },
  hooks: {
    onPreToolUse: (input: { toolName: string; timestamp: number; toolArgs: unknown }, invocation: { sessionId: string }) => {
      const key = input.toolName + "_" + input.timestamp;
      toolStartTimes.set(key, Date.now());
      logToolExecution({
        timestamp: new Date().toISOString(),
        sessionId: invocation.sessionId,
        toolName: input.toolName,
        args: input.toolArgs,
      });
      console.log(`[hook] Tool START: ${input.toolName}`);
      return { permissionDecision: "allow" as const };
    },
    onPostToolUse: (input: { toolName: string; timestamp: number; toolArgs: unknown; toolResult: { resultType: string; textResultForLlm: string } }, invocation: { sessionId: string }) => {
      const key = input.toolName + "_" + input.timestamp;
      const startTime = toolStartTimes.get(key);
      const durationMs = startTime ? Date.now() - startTime : undefined;
      toolStartTimes.delete(key);
      const status = input.toolResult.resultType === "failure" ? "failure" : "success";
      const summary = input.toolResult.textResultForLlm.slice(0, 200);
      logToolExecution({
        timestamp: new Date().toISOString(),
        sessionId: invocation.sessionId,
        toolName: input.toolName,
        args: input.toolArgs,
        result: { status, summary },
        durationMs,
        usage: latestUsage,
      });
      console.log(`[hook] Tool END: ${input.toolName} (${durationMs}ms) [${status}]`);
      return {};
    },
  },
};

export async function sendChatMessage(
  sessionId: string | undefined,
  message: string,
): Promise<ReadableStream<Uint8Array>> {
  const client = getClient();

  let session: CopilotSession;
  if (sessionId && sessions.has(sessionId)) {
    session = sessions.get(sessionId)!;
  } else if (sessionId) {
    try {
      session = await client.resumeSession(sessionId, SESSION_CONFIG);
      sessions.set(session.sessionId, session);
    } catch {
      session = await client.createSession(SESSION_CONFIG);
      sessions.set(session.sessionId, session);
    }
  } else {
    session = await client.createSession(SESSION_CONFIG);
    sessions.set(session.sessionId, session);
  }

  const encoder = new TextEncoder();

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      let gotDelta = false;

      const unsub = session.on((event) => {
        if (event.type === "assistant.message_delta") {
          gotDelta = true;
          const payload = JSON.stringify({
            type: "delta",
            content: event.data.deltaContent,
          });
          controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
        } else if (event.type === "assistant.message" && !gotDelta) {
          // Fallback: if no streaming deltas arrived, send the full message
          const payload = JSON.stringify({
            type: "delta",
            content: event.data.content,
          });
          controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
        }
      });

      try {
        await session.send({ prompt: message });

        await new Promise<void>((resolve, reject) => {
          const unsubIdle = session.on("session.idle", () => {
            unsubIdle();
            resolve();
          });
          const unsubError = session.on("session.error", (event) => {
            unsubError();
            reject(new Error(event.data.message));
          });
        });

        const done = JSON.stringify({
          type: "done",
          sessionId: session.sessionId,
        });
        controller.enqueue(encoder.encode(`data: ${done}\n\n`));
      } catch (err) {
        const errorPayload = JSON.stringify({
          type: "error",
          message: err instanceof Error ? err.message : "Unknown error",
        });
        controller.enqueue(encoder.encode(`data: ${errorPayload}\n\n`));
      } finally {
        unsub();
        controller.close();
      }
    },
  });
}

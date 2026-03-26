import { NextRequest } from "next/server";
import { sendChatMessage } from "@/lib/copilot-chat";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, sessionId } = body as {
      message?: string;
      sessionId?: string;
    };

    if (!message || typeof message !== "string" || message.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "message is required and must be a non-empty string" }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    const stream = await sendChatMessage(sessionId, message.trim());

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Internal server error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}

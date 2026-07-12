import { publicEnv } from "@/shared/validation/env";

const API_BASE = publicEnv.NEXT_PUBLIC_API_URL || "/api";

function parseSseChunk(chunk) {
  const event = { type: "message", data: "" };

  chunk.split("\n").forEach((line) => {
    if (line.startsWith("event:")) event.type = line.slice(6).trim();
    if (line.startsWith("data:")) event.data += line.slice(5).trim();
  });

  if (!event.data) return null;

  try {
    return JSON.parse(event.data);
  } catch {
    return null;
  }
}

export function createRealtimeConnection({ accessToken, onEvent, onError }) {
  const controller = new AbortController();

  async function connect() {
    try {
      const response = await fetch(`${API_BASE}/auth/events`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        throw new Error("Realtime connection failed");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (!controller.signal.aborted) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const messages = buffer.split("\n\n");
        buffer = messages.pop() || "";

        messages.forEach((message) => {
          const event = parseSseChunk(message);
          if (event) onEvent?.(event);
        });
      }
    } catch (error) {
      if (!controller.signal.aborted) onError?.(error);
    }
  }

  connect();

  return {
    close() {
      controller.abort();
    },
  };
}

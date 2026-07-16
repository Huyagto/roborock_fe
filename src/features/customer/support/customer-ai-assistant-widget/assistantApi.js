import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";

export function createChatSession(body = {}) {
  return apiResource.post(API_ENDPOINTS.chat.sessions, body);
}

export function sendChatMessage(body = {}) {
  return apiResource.post(API_ENDPOINTS.chat.messages, body);
}

export function getChatSessionMessages(sessionId, sessionAccessToken) {
  return apiResource.get(API_ENDPOINTS.chat.sessionMessages(sessionId), {
    query: sessionAccessToken ? { sessionAccessToken } : {},
  });
}

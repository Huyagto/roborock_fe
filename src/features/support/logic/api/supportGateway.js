import { buildApiOperationPath } from "@/shared/api/generated/apiOperations";
import { apiResource } from "@/shared/api/resource";
import { SUPPORT_OPERATION_IDS } from "./supportOperationIds";
import { ticketRequestSchema } from "./supportSchemas";

function extractItems(data) {
  const candidates = [data, data?.items, data?.data, data?.data?.items, data?.result?.items, data?.payload?.items];
  return candidates.find(Array.isArray) || [];
}

function extractTotal(data, items) {
  if (Array.isArray(data)) return items.length;
  const candidates = [data?.total, data?.meta?.total, data?.pagination?.total, data?.data?.total, data?.result?.total];
  const matched = candidates.find((value) => Number.isFinite(Number(value)));
  return matched != null ? Number(matched) : items.length;
}

export async function listTickets(params = {}) {
  const data = await apiResource.get(
    buildApiOperationPath(SUPPORT_OPERATION_IDS.listTickets),
    { query: params },
  );
  const items = extractItems(data);
  return { ...data, items, total: data?.pagination?.total ?? extractTotal(data, items) };
}

export function getTicket(reference) {
  return apiResource.get(
    buildApiOperationPath(SUPPORT_OPERATION_IDS.getTicketByReference, {
      reference,
    }),
  );
}

export function createTicket(body) {
  return apiResource.post(
    buildApiOperationPath(SUPPORT_OPERATION_IDS.createTicket),
    body,
    { requestSchema: ticketRequestSchema },
  );
}

export function listTicketAttachments(ticketId) {
  return apiResource.get(
    buildApiOperationPath(SUPPORT_OPERATION_IDS.listTicketAttachments, {
      id: ticketId,
    }),
  );
}

export function uploadTicketAttachments(ticketId, files = []) {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));
  return apiResource.upload(
    buildApiOperationPath(SUPPORT_OPERATION_IDS.uploadTicketAttachments, {
      id: ticketId,
    }),
    formData,
  );
}

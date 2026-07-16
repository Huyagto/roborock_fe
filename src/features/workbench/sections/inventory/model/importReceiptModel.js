export function normalizeImportReceiptsResponse(payload) {
  if (Array.isArray(payload)) return { items: payload, suppliers: [] };

  return {
    items: Array.isArray(payload?.items) ? payload.items : [],
    suppliers: Array.isArray(payload?.suppliers) ? payload.suppliers : [],
  };
}

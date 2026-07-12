export function parseStoredJson(raw, schema, fallback = null) {
  try {
    if (raw === null) return fallback;
    const result = schema.safeParse(JSON.parse(raw));
    return result.success ? result.data : fallback;
  } catch {
    return fallback;
  }
}

export function readStorage(storage, key, schema, fallback = null) {
  if (!storage) return fallback;
  return parseStoredJson(storage.getItem(key), schema, fallback);
}

export function writeStorage(storage, key, schema, value) {
  if (!storage) return false;
  const result = schema.safeParse(value);
  if (!result.success) return false;
  storage.setItem(key, JSON.stringify(result.data));
  return true;
}

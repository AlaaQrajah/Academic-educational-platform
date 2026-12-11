export function sanitizeText(value: string): string {
  return value
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/<\/?[^>]+(>|$)/g, "")
    .replace(/\u0000/g, "")
    .trim();
}

export function sanitizeObject<T>(input: T): T {
  if (typeof input === "string") {
    return sanitizeText(input) as T;
  }
  if (Array.isArray(input)) {
    return input.map((item) => sanitizeObject(item)) as T;
  }
  if (input && typeof input === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(input)) {
      out[key] = sanitizeObject(val);
    }
    return out as T;
  }
  return input;
}

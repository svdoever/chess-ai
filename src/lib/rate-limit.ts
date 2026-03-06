const hits = new Map<string, { count: number; resetAt: number }>();

export function enforceRateLimit(key: string, limit = 30, windowMs = 60_000) {
  const now = Date.now();
  const state = hits.get(key);

  if (!state || now > state.resetAt) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }

  if (state.count >= limit) {
    throw new Error("RATE_LIMITED");
  }

  state.count += 1;
}

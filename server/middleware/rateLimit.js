// Minimal simple rate limiter per IP (in-memory). For production, use a store (Redis) or express-rate-limit.
const hits = new Map();
const WINDOW_MS = 60_000; // 1 min
const MAX = 120; // 120 req/min

export function simpleRateLimit(req, res, next) {
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();
  const data = hits.get(ip) || { count: 0, start: now };
  if (now - data.start > WINDOW_MS) {
    data.count = 0;
    data.start = now;
  }
  data.count++;
  hits.set(ip, data);
  if (data.count > MAX)
    return res.status(429).json({ message: "Too many requests" });
  next();
}

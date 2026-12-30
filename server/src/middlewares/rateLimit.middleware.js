const stores = [];

// Periodically prune expired rate-limit entries so memory stays bounded.
const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const store of stores) {
    for (const [key, entry] of store.entries()) {
      if (entry.resetTime <= now) {
        store.delete(key);
      }
    }
  }
}, 5 * 60 * 1000);
cleanupTimer.unref?.();

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins > 0 && secs > 0) return `${mins}m ${secs}s`;
  if (mins > 0) return `${mins} minute${mins === 1 ? "" : "s"}`;
  return `${secs} second${secs === 1 ? "" : "s"}`;
}

/**
 * Creates an in-memory fixed-window rate limiter middleware.
 */
export function createRateLimiter({
  windowMs,
  max,
  keyGenerator,
  skip,
  message = "Too many requests. Please try again later.",
}) {
  const store = new Map();
  stores.push(store);

  return function rateLimitMiddleware(req, res, next) {
    if (skip?.(req)) {
      return next();
    }

    const now = Date.now();
    const rawKey = keyGenerator
      ? keyGenerator(req)
      : req.user?._id
        ? `user:${req.user._id}`
        : `ip:${req.ip || req.socket?.remoteAddress || "unknown"}`;

    let entry = store.get(rawKey);
    if (!entry || entry.resetTime <= now) {
      entry = { count: 0, resetTime: now + windowMs };
      store.set(rawKey, entry);
    }

    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((entry.resetTime - now) / 1000),
    );
    const resetEpoch = Math.ceil(entry.resetTime / 1000);

    res.setHeader("X-RateLimit-Limit", String(max));
    res.setHeader("X-RateLimit-Reset", String(resetEpoch));

    if (entry.count >= max) {
      res.setHeader("X-RateLimit-Remaining", "0");
      res.setHeader("Retry-After", String(retryAfterSeconds));

      const resolvedMessage =
        typeof message === "function"
          ? message(retryAfterSeconds, formatDuration(retryAfterSeconds))
          : message;

      return res.status(429).json({
        success: false,
        statusCode: 429,
        message: resolvedMessage,
        retryAfterSeconds,
        resetAt: new Date(entry.resetTime).toISOString(),
      });
    }

    entry.count += 1;
    res.setHeader("X-RateLimit-Remaining", String(Math.max(0, max - entry.count)));
    return next();
  };
}

const ipKey = (req) =>
  `ip:${req.ip || req.socket?.remoteAddress || "unknown"}`;

const userOrIpKey = (req) =>
  req.user?._id ? `user:${req.user._id}` : ipKey(req);

export const SYNC_ALL_COOLDOWN_MS = 10 * 60 * 1000;

export const globalApiLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 120,
  keyGenerator: ipKey,
  skip: (req) => req.path.startsWith("/healthcheck"),
  message: (_, wait) =>
    `Too many requests from this IP. Please try again in ${wait}.`,
});

export const syncAllProfilesLimiter = createRateLimiter({
  windowMs: SYNC_ALL_COOLDOWN_MS,
  max: 1,
  keyGenerator: userOrIpKey,
  skip: (req) => req.body?.onlyIfDue === true,
  message: (_, wait) =>
    `You can sync all profiles once every 10 minutes. Please wait ${wait}.`,
});

export const singlePlatformSyncLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 5,
  keyGenerator: userOrIpKey,
  message: (_, wait) =>
    `Platform sync rate limit reached. Please try again in ${wait}.`,
});

export const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  keyGenerator: ipKey,
  message: (_, wait) =>
    `Too many authentication attempts. Please try again in ${wait}.`,
});

export const authEmailLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  keyGenerator: ipKey,
  message: (_, wait) =>
    `Too many email requests. Please wait ${wait} before trying again.`,
});

export const contestSyncLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 3,
  keyGenerator: ipKey,
  message: (_, wait) =>
    `Contest sync is rate-limited to prevent overload. Try again in ${wait}.`,
});

export const contestVerifyLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 12,
  keyGenerator: userOrIpKey,
  message: (_, wait) =>
    `Too many verification requests. Please wait ${wait}.`,
});

export const roomMutationLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 15,
  keyGenerator: userOrIpKey,
  message: (_, wait) =>
    `Too many room requests. Please try again in ${wait}.`,
});

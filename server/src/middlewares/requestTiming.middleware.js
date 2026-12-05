import { randomUUID } from "node:crypto";

function requestCategory(path) {
  if (path === "/api/v1/healthcheck") return "healthcheck";
  if (path === "/api/v1/auth/current-user") return "session";
  if (path === "/api/v1/auth/refresh-token") return "session_refresh";
  if (path === "/api/v1/sheets") return "sheets";
  if (/^\/api\/v1\/sheets\/[^/]+$/.test(path)) return "sheet_detail";
  if (path.startsWith("/api/v1/leaderboard/")) return "leaderboard";
  return null;
}

export function requestTiming(req, res, next) {
  const route = requestCategory(req.path.replace(/\/+$/, ""));
  if (!route) return next();

  const startedAt = performance.now();
  const requestId = randomUUID();
  res.setHeader("X-Request-Id", requestId);

  function log(outcome) {
    console.info(JSON.stringify({
      event: "request_timing",
      requestId,
      route,
      method: req.method,
      status: res.headersSent ? res.statusCode : null,
      durationMs: Number((performance.now() - startedAt).toFixed(1)),
      serverTiming: res.getHeader("Server-Timing") ?? null,
      outcome,
    }));
  }

  res.once("finish", () => log("finished"));
  res.once("close", () => {
    if (!res.writableFinished) log("aborted");
  });
  next();
}

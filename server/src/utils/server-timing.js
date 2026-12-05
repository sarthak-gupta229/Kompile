export function recordServerTiming(res, metric, startedAt) {
  res.append("Server-Timing", `${metric};dur=${(performance.now() - startedAt).toFixed(1)}`);
}

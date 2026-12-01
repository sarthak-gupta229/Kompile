import { ApiError } from "../utils/api-error.js";

export async function fetchGfgSolvedProblems(handle, signal = AbortSignal.timeout(10000)) {
  try {
    const response = await fetch("https://practiceapi.geeksforgeeks.org/api/v1/user/problems/submissions/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ handle }),
      signal,
    });
    if (!response.ok) throw new Error("GeeksforGeeks request failed");
    const data = await response.json();
    if (data.status !== "success" || !data.result || typeof data.result !== "object") {
      throw new Error("Missing solved problems");
    }
    return data.result;
  } catch {
    throw new ApiError(502, "GeeksforGeeks could not provide solved problems. Try again shortly.");
  }
}

export function gfgSolvedAt(value) {
  if (typeof value !== "string") return null;
  const timestamp = value.trim().replace(" ", "T");
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?$/i.test(timestamp)) return null;
  // Offset-free times follow the UTC convention used by the Profile Tracker.
  const date = new Date(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(timestamp) ? timestamp : `${timestamp}Z`);
  return Number.isFinite(+date) ? date : null;
}

export async function fetchGfgAcceptedSolves(handle) {
  const submissions = await fetchGfgSolvedProblems(handle);
  return Object.values(submissions).flatMap((group) =>
    Object.entries(group ?? {}).flatMap(([id, problem]) => {
      const solvedAt = gfgSolvedAt(problem?.user_subtime);
      return solvedAt && typeof problem.slug === "string"
        ? [{ id, titleSlug: problem.slug.toLowerCase(), solvedAt }]
        : [];
    }),
  );
}

export async function fetchGfgRawData(handle) {
  const profileUrl = new URL("https://authapi.geeksforgeeks.org/api-get/user-profile-info/");
  profileUrl.search = new URLSearchParams({ handle, article_count: "false", redirect: "true" });
  const signal = AbortSignal.timeout(10000);

  const profile = fetch(profileUrl, { signal }).then(async (response) => {
    if (response.status === 404) throw new ApiError(404, "GeeksforGeeks user not found");
    if (!response.ok) throw new ApiError(502, "GeeksforGeeks could not provide profile data");
    const data = await response.json();
    if (data.message === "User not found!") throw new ApiError(404, "GeeksforGeeks user not found");
    if (!data.data) throw new ApiError(502, "GeeksforGeeks returned incomplete profile data");
    return data.data;
  });
  const [details, submissions] = await Promise.all([profile, fetchGfgSolvedProblems(handle, signal)]);
  return { handle, profile: details, submissions };
}

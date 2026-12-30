import { load } from "cheerio";
import { fetchLeetcodeBadges } from "./leetcode.service.js";

export function parseAchievements(html) {
  const $ = load(html);
  if (!$('meta[property="og:type"][content="profile"], .vcard-username, .achievement-badge-card').length) {
    throw new Error("Missing GitHub profile");
  }
  // The sidebar repeats some of the badges from the full achievements tab.
  const badges = new Map();
  $('img[alt^="Achievement: "]').each((_, image) => {
    const name = $(image).attr("alt").slice("Achievement: ".length);
    const icon = $(image).attr("src");
    badges.set(name, { id: name, name, icon, earnedAt: null });
  });
  return [...badges.values()];
}

async function fetchGithubBadges(handle) {
  if (!/^[\w-]+$/.test(handle)) throw new Error("Invalid GitHub username");
  const response = await fetch(`https://github.com/${handle}?tab=achievements`, {
    signal: AbortSignal.timeout(10000),
    redirect: "error",
  });
  if (!response.ok) throw new Error("GitHub unavailable");
  return parseAchievements(await response.text());
}

const providers = { github: fetchGithubBadges, leetcode: fetchLeetcodeBadges };
const cache = new Map();

export function invalidateBadges(platform, handle) {
  cache.delete(`${platform}:${handle}`);
}

export async function getBadgeGroup(platform, handle) {
  const fetchBadges = providers[platform];
  if (!fetchBadges) return { platform, status: "unsupported", badges: [] };

  // Share pending lookups between visitors, including on public profile pages.
  const key = `${platform}:${handle}`;
  let entry = cache.get(key);
  if (!entry || entry.expires <= Date.now()) {
    if (cache.size >= 500) cache.delete(cache.keys().next().value);
    const promise = fetchBadges(handle)
      .then(badges => ({ platform, status: "ok", badges }))
      .catch(() => {
        if (cache.get(key) === entry) cache.delete(key);
        return { platform, status: "unavailable", badges: [] };
      });
    entry = { promise, expires: Date.now() + 10 * 60_000 };
    cache.set(key, entry);
  }
  return entry.promise;
}

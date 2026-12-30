import test from "node:test";
import assert from "node:assert/strict";
import router from "../src/routes/platform.routes.js";
import { User } from "../src/models/user.models.js";
import { getBadgeGroup, invalidateBadges, parseAchievements } from "../src/services/badges.service.js";

const html = `<img class="achievement-badge-sidebar" alt="Achievement: Pull Shark" src="https://github.githubassets.com/a.png">
  <img class="achievement-badge-card" alt="Achievement: Pull Shark" src="https://github.githubassets.com/a.png">`;

test("GitHub sidebar duplicates are removed and invalid pages are not empty collections", () => {
  assert.deepEqual(parseAchievements(html).map(item => item.name), ["Pull Shark"]);
  assert.throws(() => parseAchievements("<p>Unavailable</p>"));
  assert.deepEqual(parseAchievements('<div class="vcard-username">user</div>'), []);
});

test("badge route uses the requested profile and preserves successful results on partial failure", async t => {
  t.mock.method(User, "findOne", ({ username }) => {
    assert.equal(username, "viewerTarget");
    return { lean: async () => ({ connectedPlatforms: [
      { platform: "github", username: "test-profile" },
      { platform: "codeforces", username: "test" },
      { platform: "leetcode", username: "test" },
    ] }) };
  });
  t.mock.method(globalThis, "fetch", async () => new Response(html));
  const axios = (await import("axios")).default;
  t.mock.method(axios.Axios.prototype, "request", async () => { throw new Error("offline"); });
  const result = await new Promise((resolve, reject) => {
    router.handle({ method: "GET", url: "/badges/viewerTarget" }, { json: resolve }, reject);
  });
  assert.deepEqual(result.data.map(group => group.status), ["unavailable", "ok", "unsupported"]);
  assert.equal(result.data[1].badges.length, 1);
});

test("concurrent visits share a lookup until sync invalidates it", async t => {
  const request = t.mock.method(globalThis, "fetch", async () => new Response(html));
  const read = () => getBadgeGroup("github", "second-profile");
  await Promise.all([read(), read()]);
  assert.equal(request.mock.callCount(), 1);
  invalidateBadges("github", "second-profile");
  await read();
  assert.equal(request.mock.callCount(), 2);
});

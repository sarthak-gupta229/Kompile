import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
  singlePlatformSyncLimiter,
  syncAllProfilesLimiter,
} from "../middlewares/rateLimit.middleware.js";
import {
  syncGithubProfile,
  syncLeetcodeProfile,
  syncCodeforcesProfile,
  syncGfgProfile,
  syncAllProfiles,
  getUserStats,
  getUserBadges,
  getSpecificPlatformData,
} from "../controllers/platform.controller.js";

const router = Router();

router.route("/sync/github").post(verifyJWT, singlePlatformSyncLimiter, syncGithubProfile);
router.route("/sync/leetcode").post(verifyJWT, singlePlatformSyncLimiter, syncLeetcodeProfile);
router.route("/sync/codeforces").post(verifyJWT, singlePlatformSyncLimiter, syncCodeforcesProfile);
router.route("/sync/gfg").post(verifyJWT, singlePlatformSyncLimiter, syncGfgProfile);
router.route("/sync/all").post(verifyJWT, syncAllProfilesLimiter, syncAllProfiles);

router.route("/stats").get(verifyJWT, getUserStats);
router.route("/stats/:username").get(getUserStats);

router.route("/badges/:username").get(getUserBadges);

router.route("/:platform").get(verifyJWT, getSpecificPlatformData);
router.route("/:platform/:username").get(getSpecificPlatformData);

export default router;

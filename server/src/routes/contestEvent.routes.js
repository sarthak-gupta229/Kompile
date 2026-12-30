import { Router } from "express";
import { contestSyncLimiter } from "../middlewares/rateLimit.middleware.js";
import {
  getContestEvents,
  syncContestEvents,
  getTodayContests,
} from "../controllers/contestEvent.controller.js";

const router = Router();

router.get("/contests", getContestEvents);

router.post("/contests/sync", contestSyncLimiter, syncContestEvents);

router.route("/contests/today").get(getTodayContests);

export default router;

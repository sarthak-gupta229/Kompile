import { Router } from "express";
import crypto from "node:crypto";
import passport, { googleConfigured } from "../config/passport.js";
import { ApiError } from "../utils/api-error.js";
import {
  changeCurrentPassword,
  forgotPasswordRequest,
  getCurrentUser,
  googleAuthCallback,
  login,
  logoutUser,
  refreshAccessToken,
  registerUser,
  resendEmailVerification,
  resetForgotPassword,
  verifyEmail,
  getLoginHistory,
} from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validator.middleware.js";
import {
  userChangeCurrentPasswordValidator,
  userForgotPasswordValidator,
  userLoginValidator,
  userRegisterValidator,
  userResetForgotPasswordValidator,
} from "../validators/index.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
  authEmailLimiter,
  authLimiter,
} from "../middlewares/rateLimit.middleware.js";

let router = Router();

// Public routes
router.route("/register").post(authLimiter, userRegisterValidator(), validate, registerUser);
router.route("/login").post(authLimiter, userLoginValidator(), validate, login);

router.route("/verify-email/:verificationToken").get(verifyEmail);
router.route("/refresh-token").post(authLimiter, refreshAccessToken);
router.route("/resend-email-verification").post(authEmailLimiter, resendEmailVerification);

const googleStateCookie = "kompileGoogleState";
const googleCookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
});
const googleFailureUrl = () => `${(process.env.CLIENT_URL || "http://localhost:5173").replace(/\/+$/, "")}/login?error=google_auth_failed`;

router.get("/google", (req, res, next) => {
  if (!googleConfigured) return next(new ApiError(503, "Google sign-in is not configured."));
  const state = crypto.randomBytes(32).toString("hex");
  res.cookie(googleStateCookie, state, { ...googleCookieOptions(), maxAge: 10 * 60_000 });
  return passport.authenticate("google", { scope: ["openid", "profile", "email"], session: false, state })(req, res, next);
});

router.get("/google/callback", (req, res, next) => {
  const expected = req.cookies?.[googleStateCookie];
  const received = req.query.state;
  res.clearCookie(googleStateCookie, googleCookieOptions());
  if (!googleConfigured || !/^[a-f0-9]{64}$/.test(expected ?? "") ||
      typeof received !== "string" || !/^[a-f0-9]{64}$/.test(received) ||
      !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(received))) {
    console.warn("[Google OAuth] Callback rejected: configuration or state validation failed");
    return res.redirect(googleFailureUrl());
  }
  return passport.authenticate("google", { session: false }, (error, user, info) => {
    if (error || !user) {
      const reason = error ? "callback_error" : info?.reason ?? "provider_rejected";
      console.warn("[Google OAuth] Callback failed:", reason);
      return res.redirect(googleFailureUrl());
    }
    req.user = user;
    next();
  })(req, res, next);
}, googleAuthCallback);
router
  .route("/forgot-password")
  .post(authEmailLimiter, userForgotPasswordValidator(), validate, forgotPasswordRequest);
router
  .route("/reset-password/:resetToken")
  .post(authEmailLimiter, userResetForgotPasswordValidator(), validate, resetForgotPassword);

//secure routes
router.route("/logout").post(verifyJWT, logoutUser);
router.route("/current-user").get(verifyJWT, getCurrentUser);
router
  .route("/change-password")
  .post(
    verifyJWT,
    userChangeCurrentPasswordValidator(),
    validate,
    changeCurrentPassword,
  );

router.route("/me/login-history").get(verifyJWT, getLoginHistory);

export default router;

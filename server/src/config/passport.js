import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { User } from "../models/user.models.js";

export const googleConfigured = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_CALLBACK_URL,
);

if (googleConfigured) passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        if (typeof profile.id !== "string" || !profile.id) {
          return done(null, false, { reason: "missing_google_id" });
        }

        let user = await User.findOne({ googleId: profile.id });
        if (user) return done(null, user);

        const accountEmail = profile.emails?.find((entry) => entry.verified === true);
        const email = accountEmail?.value?.trim().toLowerCase();
        if (!email) return done(null, false, { reason: "missing_verified_email" });

        user = await User.findOne({ email });
        if (user) {
          // Google is authoritative for Gmail and Google Workspace addresses.
          const hostedDomain = profile._json?.hd;
          if (!email.endsWith("@gmail.com") &&
              !(typeof hostedDomain === "string" && hostedDomain)) {
            return done(null, false, { reason: "google_email_link_unavailable" });
          }

          const linkedUser = await User.findOneAndUpdate(
            { _id: user._id, email, $or: [{ googleId: null }, { googleId: profile.id }] },
            { $set: { googleId: profile.id, isEmailVerified: true } },
            { new: true },
          );
          if (!linkedUser) {
            return done(null, false, { reason: "google_email_link_unavailable" });
          }
          return done(null, linkedUser);
        }

        
        const baseUsername = email.split("@")[0].toLowerCase().replace(/[^a-z0-9_]/g, "_");
        const candidateUsername = `${baseUsername}_${profile.id.slice(-4)}`;

       
        const taken = await User.findOne({ username: candidateUsername });
        const finalUsername = taken
          ? `${baseUsername}_${profile.id.slice(-6)}`
          : candidateUsername;

        user = await User.create({
          email,
          username: finalUsername,
          fullname: profile.displayName || baseUsername,
          avatar: {
            url: profile.photos?.[0]?.value || `https://placehold.co/200x200`,
            localPath: "",
          },
          googleId: profile.id,
          authProvider: "google",
          isEmailVerified: true, 
        });

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    },
  ),
);

export default passport;

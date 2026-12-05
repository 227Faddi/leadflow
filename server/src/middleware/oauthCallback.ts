import { isOAuthErrorCode } from "@leadflow/shared";
import type { RequestHandler } from "express";
import passport from "passport";
import { env } from "../config/index.ts";
import type { UserModel } from "../models/User.ts";

// Finishes a Google or GitHub sign-in. On failure, sends the user back to the
// client's login page with an error code instead of a JSON error on the API URL.
export const oauthCallback =
  (provider: "google" | "github"): RequestHandler =>
  (req, res, next) => {
    passport.authenticate(
      provider,
      { session: false },
      (err: unknown, user: UserModel | false, info?: { message?: string }) => {
        if (err || !user) {
          if (err) {
            console.error(`${provider} sign-in failed:`, err);
          }
          const code = info?.message;
          const errorCode = isOAuthErrorCode(code) ? code : "failed";
          res.redirect(`${env.CLIENT_URL}/login?error=${errorCode}`);
          return;
        }
        req.user = { id: user.id };
        next();
      }
    )(req, res, next);
  };

import express from "express";
import passport from "passport";
import { loginSchema, signupSchema } from "@leadflow/shared";
import authControllers from "../controllers/authControllers.ts";
import upload from "../middleware/multer.ts";
import { oauthCallback } from "../middleware/oauthCallback.ts";
import { validate } from "../middleware/validate.ts";

const router = express.Router();

router.get("/refresh", authControllers.refresh);
router.post("/login", validate(loginSchema), authControllers.login);
router.post("/guest", authControllers.loginAsGuest);
router.post("/logout", authControllers.logout);
router.post(
  "/signup",
  upload.single("profileImg"),
  validate(signupSchema),
  authControllers.signup
);

router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

router.get(
  "/google/callback",
  oauthCallback("google"),
  authControllers.socialCallback
);

router.get(
  "/github",
  passport.authenticate("github", { scope: ["user:email"] })
);

router.get(
  "/github/callback",
  oauthCallback("github"),
  authControllers.socialCallback
);

export default router;

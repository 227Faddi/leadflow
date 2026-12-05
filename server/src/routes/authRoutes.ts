import express from "express";
import passport from "passport";
import { loginSchema, signupSchema } from "@leadflow/shared";
import { env } from "../config/index.ts";
import authControllers from "../controllers/authControllers.ts";
import upload from "../middleware/multer.ts";
import { validate } from "../middleware/validate.ts";

const router = express.Router();

router.get("/refresh", authControllers.refresh);
router.post("/login", validate(loginSchema), authControllers.login);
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
  passport.authenticate("google", {
    session: false,
    failureRedirect: env.CLIENT_URL,
  }),
  authControllers.socialCallback
);

router.get(
  "/github",
  passport.authenticate("github", { scope: ["user:email"] })
);

router.get(
  "/github/callback",
  passport.authenticate("github", {
    session: false,
    failureRedirect: env.CLIENT_URL,
  }),
  authControllers.socialCallback
);

export default router;

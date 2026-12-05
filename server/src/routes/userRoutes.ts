import { changePasswordSchema, updateUserSchema } from "@leadflow/shared";
import express from "express";
import userControllers from "../controllers/userControllers.ts";
import upload from "../middleware/multer.ts";
import { validate } from "../middleware/validate.ts";
import verifyJWT from "../middleware/verifyJWT.ts";

const router = express.Router();

router.use(verifyJWT);

router.get("/me", userControllers.getUser);
router.put(
  "/me",
  upload.single("profileImg"),
  validate(updateUserSchema),
  userControllers.updateUser
);
router.delete("/me", userControllers.deleteUser);
router.put(
  "/me/password",
  validate(changePasswordSchema),
  userControllers.updatePassword
);

export default router;

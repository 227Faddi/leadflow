import bcrypt from "bcrypt";
import type { Request, Response } from "express";
import { env } from "../config/index.ts";
import cloudinary from "../middleware/cloudinary.ts";
import User from "../models/User.ts";
import { BadRequestError, NotFoundError } from "../utils/errors.ts";
import { getUserId, HIDDEN_USER_FIELDS, toPublicUser } from "../utils/user.ts";
import { REFRESH_COOKIE_OPTIONS } from "../utils/tokens.ts";

export default {
  getUser: async (req: Request, res: Response) => {
    const user = await User.findOne({
      where: { id: getUserId(req) },
      attributes: { exclude: HIDDEN_USER_FIELDS },
    });
    if (!user) {
      throw new NotFoundError("User not found");
    }
    res.status(200).send(toPublicUser(user));
  },

  updateUser: async (req: Request, res: Response) => {
    const userUpdates = req.body;
    const { username } = req.body;
    const profileImg = req.file;

    const user = await User.findOne({
      where: { id: getUserId(req) },
      attributes: { exclude: HIDDEN_USER_FIELDS },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    if (user.id === env.GUEST_ID) {
      throw new BadRequestError("Sorry you can not modify this profile");
    }

    // Check values before uploading anything (keeping your own username is fine)
    if (username && username !== user.username) {
      const usernameTaken = await User.findOne({ where: { username } });
      if (usernameTaken) {
        throw new BadRequestError(
          "Username already taken. Please choose another one"
        );
      }
    }

    if (profileImg) {
      // Change image in cloudinary
      const customName = `profile_picture_${username}_${Date.now()}`;
      const result = await cloudinary.uploader.upload(profileImg.path, {
        public_id: customName,
      });
      userUpdates.profileImg = result.secure_url;
      userUpdates.cloudinaryId = result.public_id;
      // Delete the old image in cloudinary (if the user had uploaded one)
      if (user.cloudinaryId) {
        await cloudinary.uploader.destroy(user.cloudinaryId);
      }
    }

    await user.update(userUpdates, {
      fields: ["username", "profileImg", "cloudinaryId"],
    });

    res.status(200).send(toPublicUser(user));
  },

  updatePassword: async (req: Request, res: Response) => {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findOne({
      where: { id: getUserId(req) },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    if (user.id === env.GUEST_ID) {
      throw new BadRequestError("Sorry you can not modify this profile");
    }

    // Accounts created with Google or GitHub have no password
    if (!user.password) {
      throw new BadRequestError(
        "This account uses Google or GitHub sign-in and has no password to change"
      );
    }

    // Check current password
    if (!(await bcrypt.compare(currentPassword, user.password))) {
      throw new BadRequestError("Invalid password. Please try again");
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const newHashedPassword = await bcrypt.hash(newPassword, salt);

    await user.update({ password: newHashedPassword });

    res.status(200).json({ message: "Password updated successfully" });
  },

  deleteUser: async (req: Request, res: Response) => {
    const user = await User.findOne({
      where: { id: getUserId(req) },
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    if (user.id === env.GUEST_ID) {
      throw new BadRequestError(
        "Sorry you can not delete this profile, create a new one instead"
      );
    }

    await user.destroy();

    // Delete the uploaded image in cloudinary (users with the default avatar have none)
    if (user.cloudinaryId) {
      await cloudinary.uploader.destroy(user.cloudinaryId);
    }

    res.clearCookie("jwt", REFRESH_COOKIE_OPTIONS);

    res.status(200).json({ message: "User deleted successfully" });
  },
};

import type { ChangePasswordInput, UpdateUserInput } from "@leadflow/shared";
import bcrypt from "bcrypt";
import type { FindOptions } from "sequelize";
import { env } from "../config/index.ts";
import User, { type UserModel } from "../models/User.ts";
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} from "../utils/errors.ts";
import { hashPassword } from "../utils/password.ts";
import { HIDDEN_USER_FIELDS, toPublicUser } from "../utils/user.ts";
import { deleteProfileImage, uploadProfileImage } from "./imageService.ts";

const findUser = async (
  userId: string,
  options: Omit<FindOptions, "where"> = {}
) => {
  const user = await User.findOne({ where: { id: userId }, ...options });
  if (!user) {
    throw new NotFoundError("User not found");
  }
  return user;
};

// The guest account is shared by every visitor, so it can't be changed
const assertNotGuest = (user: UserModel, message: string) => {
  if (user.id === env.GUEST_ID) {
    throw new ForbiddenError(message);
  }
};

export const getPublicUser = async (userId: string) => {
  const user = await findUser(userId, {
    attributes: { exclude: HIDDEN_USER_FIELDS },
  });
  return toPublicUser(user);
};

export const updateProfile = async (
  userId: string,
  data: UpdateUserInput,
  imagePath?: string
) => {
  const user = await findUser(userId, {
    attributes: { exclude: HIDDEN_USER_FIELDS },
  });
  assertNotGuest(user, "Sorry you can not modify this profile");

  const updates: Partial<UserModel> = { username: data.username };
  if (imagePath) {
    const { url, imageId } = await uploadProfileImage(imagePath, data.username);
    updates.profileImg = url;
    updates.cloudinaryId = imageId;
    // Delete the old image (if the user had uploaded one)
    if (user.cloudinaryId) {
      await deleteProfileImage(user.cloudinaryId);
    }
  }

  await user.update(updates, {
    fields: ["username", "profileImg", "cloudinaryId"],
  });
  return toPublicUser(user);
};

export const changePassword = async (
  userId: string,
  data: ChangePasswordInput
) => {
  const user = await findUser(userId);
  assertNotGuest(user, "Sorry you can not modify this profile");

  // Accounts created with Google or GitHub have no password
  if (!user.password) {
    throw new BadRequestError(
      "This account uses Google or GitHub sign-in and has no password to change"
    );
  }
  if (!(await bcrypt.compare(data.currentPassword, user.password))) {
    throw new BadRequestError("Invalid password. Please try again");
  }

  await user.update({ password: await hashPassword(data.newPassword) });
};

export const deleteAccount = async (userId: string) => {
  const user = await findUser(userId);
  assertNotGuest(
    user,
    "Sorry you can not delete this profile, create a new one instead"
  );

  await user.destroy();
  // Users with the default avatar have no uploaded image
  if (user.cloudinaryId) {
    await deleteProfileImage(user.cloudinaryId);
  }
};

import type { Request } from "express";
import type { InferAttributes } from "sequelize";
import type { UserModel } from "../models/User.js";
import { UnauthorizedError } from "./errors.js";

export const HIDDEN_USER_FIELDS: (keyof InferAttributes<UserModel>)[] = [
  "password",
  "createdAt",
  "updatedAt",
];

export const getUserId = (req: Request): string => {
  if (!req.user) {
    throw new UnauthorizedError();
  }
  return req.user.id;
};

export const toPublicUser = (user: UserModel) => ({
  id: user.id,
  username: user.username,
  email: user.email,
  profileImg: user.profileImg,
});

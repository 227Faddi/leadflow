import type { Request, Response } from "express";
import * as userService from "../services/userService.ts";
import { clearRefreshCookie } from "../utils/tokens.ts";
import { getUserId } from "../utils/user.ts";

export default {
  getUser: async (req: Request, res: Response) => {
    const user = await userService.getPublicUser(getUserId(req));
    res.status(200).send(user);
  },

  updateUser: async (req: Request, res: Response) => {
    const user = await userService.updateProfile(
      getUserId(req),
      req.body,
      req.file?.path
    );
    res.status(200).send(user);
  },

  updatePassword: async (req: Request, res: Response) => {
    await userService.changePassword(getUserId(req), req.body);
    res.status(200).json({ message: "Password updated successfully" });
  },

  deleteUser: async (req: Request, res: Response) => {
    await userService.deleteAccount(getUserId(req));
    clearRefreshCookie(res);
    res.status(200).json({ message: "User deleted successfully" });
  },
};

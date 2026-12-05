import { emailTakenMessages } from "@leadflow/shared";
import bcrypt from "bcrypt";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/index.ts";
import cloudinary from "../middleware/cloudinary.ts";
import User from "../models/User.ts";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../services/tokenService.ts";
import {
  BadRequestError,
  ForbiddenError,
  UnauthorizedError,
} from "../utils/errors.ts";
import {
  clearRefreshCookie,
  REFRESH_COOKIE_NAME,
  setRefreshCookie,
} from "../utils/tokens.ts";
import { getSignInMethod, getUserId } from "../utils/user.ts";

export default {
  refresh: async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!refreshToken) {
      throw new UnauthorizedError();
    }

    let userId;
    try {
      userId = verifyRefreshToken(refreshToken);
    } catch (err) {
      if (err instanceof jwt.TokenExpiredError) {
        clearRefreshCookie(res);
        throw new UnauthorizedError("Refresh token expired");
      }
      throw new ForbiddenError();
    }

    const foundUser = await User.findOne({ where: { id: userId } });
    if (!foundUser) {
      throw new UnauthorizedError();
    }

    const accessToken = signAccessToken(foundUser.id);

    res.json({ accessToken });
  },

  login: async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email: email } });

    if (user?.id !== env.GUEST_ID) {
      if (
        !user ||
        !user.password ||
        !(await bcrypt.compare(password, user.password))
      ) {
        throw new BadRequestError(
          "Invalid email or password. Please try again"
        );
      }
    }

    const accessToken = signAccessToken(user.id);
    setRefreshCookie(res, signRefreshToken(user.id));

    res.json({ accessToken });
  },

  signup: async (req: Request, res: Response) => {
    const { username, email, password } = req.body;
    const profileImg = req.file;

    // Tell the user how the existing account signs in (password, Google or GitHub)
    const userExists = await User.findOne({ where: { email: email } });
    if (userExists) {
      throw new BadRequestError(
        emailTakenMessages[getSignInMethod(userExists)]
      );
    }

    // Profile Image
    let profileImgUrl = env.AVATAR_DICEBEAR_URL + username;
    let cloudinaryId: string | undefined;
    if (profileImg) {
      const customName = `profile_picture_${username}_${Date.now()}`;
      const result = await cloudinary.uploader.upload(profileImg.path, {
        public_id: customName,
      });
      profileImgUrl = result.secure_url;
      cloudinaryId = result.public_id;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      username,
      email,
      password: hashedPassword,
      profileImg: profileImgUrl,
      cloudinaryId,
    });

    const accessToken = signAccessToken(user.id);
    setRefreshCookie(res, signRefreshToken(user.id));

    res.json({
      accessToken,
      message: `Welcome, ${username}! Your account has been created.`,
    });
  },

  logout: (req: Request, res: Response) => {
    if (!req.cookies?.[REFRESH_COOKIE_NAME]) {
      res.sendStatus(204);
      return;
    }
    clearRefreshCookie(res);

    res.status(200).json({ message: "Cookie cleared" });
  },

  socialCallback: (req: Request, res: Response) => {
    setRefreshCookie(res, signRefreshToken(getUserId(req)));

    res.redirect(env.CLIENT_URL + "/dashboard");
  },
};

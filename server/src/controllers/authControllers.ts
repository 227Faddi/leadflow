import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/index.ts";
import * as authService from "../services/authService.ts";
import { signAccessToken, signRefreshToken } from "../services/tokenService.ts";
import { ForbiddenError, UnauthorizedError } from "../utils/errors.ts";
import {
  clearRefreshCookie,
  REFRESH_COOKIE_NAME,
  setRefreshCookie,
} from "../utils/tokens.ts";
import { getUserId } from "../utils/user.ts";

// Sends the access token in the body and the refresh token as a cookie
const sendTokens = (res: Response, userId: string, message?: string) => {
  setRefreshCookie(res, signRefreshToken(userId));
  res.json({ accessToken: signAccessToken(userId), message });
};

export default {
  refresh: async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!refreshToken) {
      throw new UnauthorizedError();
    }

    try {
      const accessToken = await authService.refreshAccessToken(refreshToken);
      res.json({ accessToken });
    } catch (err) {
      if (err instanceof jwt.TokenExpiredError) {
        clearRefreshCookie(res);
        throw new UnauthorizedError("Refresh token expired");
      }
      if (err instanceof jwt.JsonWebTokenError) {
        throw new ForbiddenError();
      }
      throw err;
    }
  },

  login: async (req: Request, res: Response) => {
    const userId = await authService.login(req.body);
    sendTokens(res, userId);
  },

  signup: async (req: Request, res: Response) => {
    const user = await authService.signup(req.body, req.file?.path);
    sendTokens(
      res,
      user.id,
      `Welcome, ${user.username}! Your account has been created.`
    );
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

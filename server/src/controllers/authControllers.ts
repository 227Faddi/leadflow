import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/index.ts";
import * as authService from "../services/authService.ts";
import { signAccessToken, signRefreshToken } from "../services/tokenService.ts";
import { UnauthorizedError } from "../utils/errors.ts";
import {
  clearRefreshCookie,
  REFRESH_COOKIE_NAME,
  setRefreshCookie,
} from "../utils/tokens.ts";
import { getUserId } from "../utils/user.ts";

// Sends the access token in the body and the refresh token as a cookie
const sendTokens = (
  res: Response,
  userId: string,
  { status = 200, message }: { status?: number; message?: string } = {}
) => {
  setRefreshCookie(res, signRefreshToken(userId));
  res.status(status).json({ accessToken: signAccessToken(userId), message });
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
        throw new UnauthorizedError();
      }
      throw err;
    }
  },

  login: async (req: Request, res: Response) => {
    const userId = await authService.login(req.body);
    sendTokens(res, userId);
  },

  loginAsGuest: async (_req: Request, res: Response) => {
    const userId = await authService.loginAsGuest();
    sendTokens(res, userId, {
      message: "Welcome! You're exploring LeadFlow as a guest.",
    });
  },

  signup: async (req: Request, res: Response) => {
    const user = await authService.signup(req.body, req.file?.path);
    sendTokens(res, user.id, {
      status: 201,
      message: `Welcome, ${user.username}! Your account has been created.`,
    });
  },

  logout: (_req: Request, res: Response) => {
    clearRefreshCookie(res);
    res.sendStatus(204);
  },

  socialCallback: (req: Request, res: Response) => {
    setRefreshCookie(res, signRefreshToken(getUserId(req)));

    res.redirect(env.CLIENT_URL + "/dashboard");
  },
};

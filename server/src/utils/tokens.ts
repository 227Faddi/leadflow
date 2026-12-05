import type { CookieOptions, Response } from "express";
import { env } from "../config/index.ts";

export const REFRESH_COOKIE_NAME = "jwt";

// Options of the refresh token cookie. A cookie is only cleared when the domain and
// path match the ones it was set with, so setting and clearing must share these.
const REFRESH_COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "none",
  domain: env.BASE_DOMAIN,
};

export const setRefreshCookie = (res: Response, refreshToken: string) => {
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...REFRESH_COOKIE_OPTIONS,
    maxAge: env.JWT_REFRESH_TOKEN_MAX_AGE,
  });
};

export const clearRefreshCookie = (res: Response) => {
  res.clearCookie(REFRESH_COOKIE_NAME, REFRESH_COOKIE_OPTIONS);
};

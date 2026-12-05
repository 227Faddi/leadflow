import type { CookieOptions } from "express";
import type { JwtPayload } from "jsonwebtoken";
import { env } from "../config/index.js";

interface TokenPayload extends JwtPayload {
  id: string;
}

export const isTokenPayload = (
  payload: string | JwtPayload
): payload is TokenPayload =>
  typeof payload !== "string" && typeof payload.id === "string";

// Options of the refresh token cookie. A cookie is only cleared when the domain and
// path match the ones it was set with, so setting and clearing must share these.
export const REFRESH_COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "none",
  domain: env.BASE_DOMAIN,
};

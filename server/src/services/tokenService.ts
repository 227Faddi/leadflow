import type { JwtPayload, Secret } from "jsonwebtoken";
import jwt from "jsonwebtoken";
import { env } from "../config/index.ts";

interface TokenPayload extends JwtPayload {
  id: string;
}

const isTokenPayload = (
  payload: string | JwtPayload
): payload is TokenPayload =>
  typeof payload !== "string" && typeof payload.id === "string";

// Both tokens carry the same payload: { id }
export const signAccessToken = (userId: string) =>
  jwt.sign({ id: userId }, env.JWT_ACCESS_TOKEN_SECRET, {
    expiresIn: env.JWT_ACCESS_TOKEN_EXPIRATION,
  });

export const signRefreshToken = (userId: string) =>
  jwt.sign({ id: userId }, env.JWT_REFRESH_TOKEN_SECRET, {
    expiresIn: env.JWT_REFRESH_TOKEN_EXPIRATION,
  });

// Returns the user id, or throws jwt's errors (for example TokenExpiredError)
const verifyToken = (token: string, secret: Secret): string => {
  const payload = jwt.verify(token, secret);
  if (!isTokenPayload(payload)) {
    throw new jwt.JsonWebTokenError("Invalid token payload");
  }
  return payload.id;
};

export const verifyAccessToken = (token: string) =>
  verifyToken(token, env.JWT_ACCESS_TOKEN_SECRET);

export const verifyRefreshToken = (token: string) =>
  verifyToken(token, env.JWT_REFRESH_TOKEN_SECRET);

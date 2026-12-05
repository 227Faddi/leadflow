import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../services/tokenService.ts";
import { ForbiddenError, UnauthorizedError } from "../utils/errors.ts";

const verifyJWT = (req: Request, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    throw new UnauthorizedError();
  }

  const token = authHeader.split(" ")[1];

  try {
    req.user = { id: verifyAccessToken(token) };
  } catch {
    throw new ForbiddenError();
  }
  next();
};

export default verifyJWT;

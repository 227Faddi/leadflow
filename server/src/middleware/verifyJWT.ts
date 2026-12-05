import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../services/tokenService.ts";
import { UnauthorizedError } from "../utils/errors.ts";

const verifyJWT = (req: Request, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    throw new UnauthorizedError();
  }

  const token = authHeader.split(" ")[1];

  try {
    req.user = { id: verifyAccessToken(token) };
  } catch {
    throw new UnauthorizedError();
  }
  next();
};

export default verifyJWT;

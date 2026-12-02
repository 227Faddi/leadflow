import { Request } from "express";
import { UnauthorizedError } from "./errors.js";

export const getUserId = (req: Request): string => {
  if (!req.user) {
    throw new UnauthorizedError();
  }
  return req.user.id;
};

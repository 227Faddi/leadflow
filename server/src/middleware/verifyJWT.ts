import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/index.js';
import { ForbiddenError, UnauthorizedError } from '../utils/errors.js';
import { isTokenPayload } from '../utils/tokens.js';

const verifyJWT = (req: Request, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw new UnauthorizedError();
  }

  const token = authHeader.split(' ')[1];

  // jwt.verify without a callback returns the payload or throws
  let payload;
  try {
    payload = jwt.verify(token, env.JWT_ACCESS_TOKEN_SECRET);
  } catch {
    throw new ForbiddenError();
  }

  if (!isTokenPayload(payload)) {
    throw new ForbiddenError();
  }

  req.user = { id: payload.id };
  next();
};

export default verifyJWT;

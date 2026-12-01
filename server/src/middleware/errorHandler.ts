import { NextFunction, Request, Response } from "express";
import { env } from "../config/index.js";
import { AppError } from "../utils/errors.js";

// Global error handler: must be registered after all routes and keep all 4 parameters,
// that's how Express recognizes an error-handling middleware.
export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // A response was already started: let Express close the connection
  if (res.headersSent) {
    next(err);
    return;
  }

  // Errors we threw on purpose (BadRequestError, NotFoundError, ...)
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }

  // Client errors raised by Express itself, e.g. malformed JSON body (400)
  const status = (err as { status?: number }).status;
  if (typeof status === "number" && status >= 400 && status < 500) {
    res.status(status).json({ message: (err as Error).message });
    return;
  }

  // Unexpected errors: log them, and don't leak details in production
  console.error(`${req.method} ${req.originalUrl}`, err);
  const message =
    env.NODE_ENV === "production" || !(err instanceof Error)
      ? "Something went wrong. Please try again."
      : err.message;
  res.status(500).json({ message });
};

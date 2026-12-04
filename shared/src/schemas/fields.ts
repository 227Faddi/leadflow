import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Email is required.")
  .max(30, "Email cannot exceed 30 characters.")
  .pipe(z.email("Please enter a valid email address."));

export const usernameSchema = z
  .string()
  .trim()
  .min(1, "Username is required.")
  .max(30, "Username cannot exceed 30 characters.");

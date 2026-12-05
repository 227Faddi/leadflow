import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .nonempty("Email is required.")
  .max(30, "Email cannot exceed 30 characters.")
  .pipe(z.email("Please enter a valid email address."));

export const usernameSchema = z
  .string()
  .trim()
  .nonempty("Username is required.")
  .max(30, "Username cannot exceed 30 characters.");

import { z } from "zod";
import { emailSchema, usernameSchema } from "./fields.ts";

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().nonempty("Password is required."),
});

export const signupSchema = z
  .object({
    username: usernameSchema,
    email: emailSchema,
    password: z.string().min(8, "Password must be at least 8 characters long."),
    confirmPassword: z.string().nonempty("Confirm Password is required."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    error: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;

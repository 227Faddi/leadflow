import { z } from "zod";
import { usernameSchema } from "./fields.ts";

export const updateUserSchema = z.object({
  username: usernameSchema,
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().nonempty("Password is required."),
    newPassword: z
      .string()
      .min(8, "New Password must be at least 8 characters long."),
    confirmPassword: z.string().nonempty("Confirm Password is required."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    error: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

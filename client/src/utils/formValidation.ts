import { signupSchema, updateUserSchema } from "@leadflow/shared";
import { z } from "zod";

// The image field only exists in the browser (FileList), so it isn't in the shared package
const profileImgSchema = z
  .instanceof(FileList)
  .transform((fileList) => fileList[0] || null)
  .refine((file) => !file || file.size <= 5 * 1024 * 1024, {
    message: "File must be 5MB or smaller.",
  })
  .refine(
    (file) =>
      !file ||
      ["image/png", "image/jpeg", "image/jpg", "image/webp"].includes(
        file.type
      ),
    { message: "Only PNG, JPEG, JPG, and WEBP images are allowed." }
  );

export const signupFormSchema = signupSchema.safeExtend({
  profileImg: profileImgSchema,
});

export const editProfileFormSchema = updateUserSchema.extend({
  profileImg: profileImgSchema,
});

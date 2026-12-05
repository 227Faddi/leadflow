import cloudinary from "../middleware/cloudinary.ts";

export const uploadProfileImage = async (
  filePath: string,
  username: string
) => {
  const result = await cloudinary.uploader.upload(filePath, {
    public_id: `profile_picture_${username}_${Date.now()}`,
  });
  return { url: result.secure_url, imageId: result.public_id };
};

export const deleteProfileImage = async (imageId: string) => {
  await cloudinary.uploader.destroy(imageId);
};

import {
  emailTakenMessages,
  GUEST_USER_ID,
  type LoginInput,
  type SignupInput,
} from "@leadflow/shared";
import bcrypt from "bcrypt";
import { env } from "../config/index.ts";
import User from "../models/User.ts";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from "../utils/errors.ts";
import { hashPassword } from "../utils/password.ts";
import { getSignInMethod } from "../utils/user.ts";
import { uploadProfileImage } from "./imageService.ts";
import { signAccessToken, verifyRefreshToken } from "./tokenService.ts";

// Returns the id of the user the credentials belong to.
export const login = async ({ email, password }: LoginInput) => {
  const user = await User.findOne({ where: { email } });
  if (
    !user ||
    !user.password ||
    !(await bcrypt.compare(password, user.password))
  ) {
    throw new BadRequestError("Invalid email or password. Please try again");
  }
  return user.id;
};

// Anyone can sign in to the shared guest account from "Try as Guest", without a password
export const loginAsGuest = async () => {
  const guest = await User.findByPk(GUEST_USER_ID, { attributes: ["id"] });
  if (!guest) {
    throw new NotFoundError("The guest account is not available");
  }
  return guest.id;
};

export const signup = async (data: SignupInput, imagePath?: string) => {
  const { username, email, password } = data;

  // Tell the user how the existing account signs in (password, Google or GitHub)
  const userExists = await User.findOne({ where: { email } });
  if (userExists) {
    throw new ConflictError(emailTakenMessages[getSignInMethod(userExists)]);
  }

  let profileImg = env.AVATAR_DICEBEAR_URL + username;
  let cloudinaryId: string | undefined;
  if (imagePath) {
    const image = await uploadProfileImage(imagePath, username);
    profileImg = image.url;
    cloudinaryId = image.imageId;
  }

  return User.create({
    username,
    email,
    password: await hashPassword(password),
    profileImg,
    cloudinaryId,
  });
};

// Returns a new access token and throws jwt's errors for an invalid or expired refresh token
export const refreshAccessToken = async (refreshToken: string) => {
  const userId = verifyRefreshToken(refreshToken);
  const user = await User.findOne({ where: { id: userId } });
  if (!user) {
    throw new UnauthorizedError();
  }
  return signAccessToken(user.id);
};

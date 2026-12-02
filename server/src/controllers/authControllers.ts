import bcrypt from "bcrypt";
import { Request, Response } from "express";
import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../config/index.js";
import cloudinary from "../middleware/cloudinary.js";
import User from "../models/User.js";
import { getUserId } from "../utils/getUserId.js";
import {
  BadRequestError,
  ForbiddenError,
  UnauthorizedError,
} from "../utils/errors.js";
import { isTokenPayload } from "../utils/tokens.js";

export default {
  refresh: async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.jwt;
    if (!refreshToken) {
      throw new UnauthorizedError();
    }

    // jwt.verify without a callback returns the payload or throws
    let payload;
    try {
      payload = jwt.verify(refreshToken, env.JWT_REFRESH_TOKEN_SECRET);
    } catch (err) {
      if (err instanceof jwt.TokenExpiredError) {
        res.clearCookie("jwt", {
          httpOnly: true,
          secure: true,
          sameSite: "none",
        });
        throw new UnauthorizedError("Refresh token expired");
      }
      throw new ForbiddenError();
    }

    if (!isTokenPayload(payload)) {
      throw new ForbiddenError();
    }

    const foundUser = await User.findOne({ where: { id: payload.id } });
    if (!foundUser) {
      throw new UnauthorizedError();
    }

    const accessToken = jwt.sign(
      { id: foundUser.dataValues.id },
      env.JWT_ACCESS_TOKEN_SECRET as jwt.Secret,
      {
        expiresIn: env.JWT_ACCESS_TOKEN_EXPIRATION as SignOptions["expiresIn"],
      }
    );

    res.json({ accessToken });
  },

  login: async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email: email } });

    if (user?.dataValues.id !== env.GUEST_ID) {
      if (
        !user ||
        !(await bcrypt.compare(password, user.dataValues.password))
      ) {
        throw new BadRequestError(
          "Invalid email or password. Please try again"
        );
      }
    }

    const accessToken = jwt.sign(
      { id: user.dataValues.id },
      env.JWT_ACCESS_TOKEN_SECRET as jwt.Secret,
      { expiresIn: env.JWT_ACCESS_TOKEN_EXPIRATION as SignOptions["expiresIn"] }
    );

    const refreshToken = jwt.sign(
      { id: user.dataValues.id },
      env.JWT_REFRESH_TOKEN_SECRET as jwt.Secret,
      {
        expiresIn: env.JWT_REFRESH_TOKEN_EXPIRATION as SignOptions["expiresIn"],
      }
    );

    // Create secure cookie with refresh token
    res.cookie("jwt", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      domain: env.BASE_DOMAIN,
      maxAge: env.JWT_REFRESH_TOKEN_MAX_AGE,
    });

    res.json({ accessToken });
  },

  signup: async (req: Request, res: Response) => {
    const { username, email, password, confirmPassword } = req.body;
    const profileImg = req.file;

    // Profile Image
    let profileImgUrl = env.AVATAR_DICEBEAR_URL + username;
    let cloudinaryId: string | undefined;
    if (profileImg) {
      const customName = `profile_picture_${username}_${Date.now()}`;
      const result = await cloudinary.uploader.upload(profileImg.path, {
        public_id: customName,
      });
      profileImgUrl = result.secure_url;
      cloudinaryId = result.public_id;
    }

    // Check Values
    if (password != confirmPassword) {
      throw new BadRequestError("Passwords do not match");
    }

    const userExists = await User.findOne({ where: { email: email } });
    if (userExists) {
      throw new BadRequestError(
        "User email already exists. Please log in instead"
      );
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      username,
      email,
      password: hashedPassword,
      profileImg: profileImgUrl,
      cloudinaryId,
    });

    const accessToken = jwt.sign(
      { id: user.dataValues.id },
      env.JWT_ACCESS_TOKEN_SECRET as jwt.Secret,
      { expiresIn: env.JWT_ACCESS_TOKEN_EXPIRATION as SignOptions["expiresIn"] }
    );

    const refreshToken = jwt.sign(
      { id: user.dataValues.id },
      env.JWT_REFRESH_TOKEN_SECRET as jwt.Secret,
      {
        expiresIn: env.JWT_REFRESH_TOKEN_EXPIRATION as SignOptions["expiresIn"],
      }
    );

    // Create secure cookie with refresh token
    res.cookie("jwt", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      domain: env.BASE_DOMAIN,
      maxAge: env.JWT_REFRESH_TOKEN_MAX_AGE,
    });

    res.json({
      accessToken,
      message: `Welcome, ${username}! Your account has been created.`,
    });
  },

  logout: (req: Request, res: Response) => {
    const cookies = req.cookies;

    if (!cookies?.jwt) {
      res.sendStatus(204);
      return;
    }
    res.clearCookie("jwt", {
      httpOnly: true,
      sameSite: "none",
      secure: true,
      domain: env.BASE_DOMAIN,
    });

    res.status(200).json({ message: "Cookie cleared" });
  },

  socialCallback: (req: Request, res: Response) => {
    const refreshToken = jwt.sign(
      { id: getUserId(req) },
      env.JWT_REFRESH_TOKEN_SECRET as jwt.Secret,
      {
        expiresIn: env.JWT_REFRESH_TOKEN_EXPIRATION as SignOptions["expiresIn"],
      }
    );

    res.cookie("jwt", refreshToken, {
      httpOnly: true,
      secure: true,
      domain: env.BASE_DOMAIN,
      maxAge: env.JWT_REFRESH_TOKEN_MAX_AGE,
    });

    res.redirect(env.CLIENT_URL + "/dashboard");
  },
};

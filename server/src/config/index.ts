import dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ quiet: true });

// A duration jsonwebtoken understands, like "15m" or "7d"
const duration = z
  .templateLiteral([z.int(), z.enum(["s", "m", "h", "d"])], {
    error: "Expected a duration like 15m or 7d",
  })
  .refine((value) => Number.parseInt(value) > 0, {
    error: "Expected a positive duration like 15m or 7d",
  });

const required = z.string().nonempty();
const httpUrl = z.url({ protocol: /^https?$/ });

const envSchema = z.object({
  // Server
  NODE_ENV: z.enum(["development", "production", "test"]),
  SERVER_PORT: z.coerce.number().int().positive(),
  CLIENT_URL: httpUrl,
  BASE_DOMAIN: required,

  // Database
  DB_STRING: z.url({ protocol: /^postgres(ql)?$/ }),

  // Gemini
  GEMINI_API_KEY: required,
  CURRENT_MODEL: required,

  // Google
  GOOGLE_CLIENT_ID: required,
  GOOGLE_CLIENT_SECRET: required,
  GOOGLE_CALLBACK_URL: httpUrl,

  // Github
  GITHUB_CLIENT_ID: required,
  GITHUB_CLIENT_SECRET: required,
  GITHUB_CALLBACK_URL: httpUrl,

  // Cloudinary
  CLOUDINARY_CLOUD_NAME: required,
  CLOUDINARY_API_KEY: required,
  CLOUDINARY_API_SECRET: required,

  // Avatar
  AVATAR_DICEBEAR_URL: httpUrl,

  // Guest profile
  GUEST_ID: z.uuid(),

  // JWT
  JWT_ACCESS_TOKEN_SECRET: z.string().min(32),
  JWT_REFRESH_TOKEN_SECRET: z.string().min(32),
  JWT_ACCESS_TOKEN_EXPIRATION: duration,
  JWT_REFRESH_TOKEN_EXPIRATION: duration,
  JWT_REFRESH_TOKEN_MAX_AGE: z.coerce.number().int().positive(),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error(
    `Invalid environment variables:\n${z.prettifyError(result.error)}`
  );
  process.exit(1);
}

export const env = result.data;

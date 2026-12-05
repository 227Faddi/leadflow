// How an existing account signs in, so users can be told which method to use
export type SignInMethod = "password" | "google" | "github";

export const emailTakenMessages: Record<SignInMethod, string> = {
  password:
    "An account with this email already exists. Log in with your email and password.",
  google:
    "This email is already registered with Google. Sign in with Google instead.",
  github:
    "This email is already registered with GitHub. Sign in with GitHub instead.",
};

// Codes the server adds to the login page URL (/login?error=...) after a
// failed Google or GitHub sign-in. Only codes travel in the URL, never text.
export const oauthErrorMessages = {
  email_taken_password: emailTakenMessages.password,
  email_taken_google: emailTakenMessages.google,
  email_taken_github: emailTakenMessages.github,
  failed: "Sign in failed. Please try again.",
} as const;

export type OAuthErrorCode = keyof typeof oauthErrorMessages;

export const isOAuthErrorCode = (value: unknown): value is OAuthErrorCode =>
  typeof value === "string" && Object.hasOwn(oauthErrorMessages, value);

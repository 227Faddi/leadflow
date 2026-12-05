import type { PassportStatic } from "passport";
import type { Profile } from "passport-github2";
import { Strategy as GitHubStrategy } from "passport-github2";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import User from "../models/User.ts";
import { getSignInMethod } from "../utils/user.ts";
import { env } from "./index.ts";

const passportConfig = (passport: PassportStatic) => {
  passport.use(
    new GoogleStrategy(
      {
        clientID: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        callbackURL: env.GOOGLE_CALLBACK_URL,
      },
      async (_accessToken, _refreshToken, profile, done) => {
        const id = profile.id as string;
        const email = (profile?.emails?.[0].value as string).toLowerCase();
        const username = profile.name?.givenName as string;
        const profileImg =
          (profile?.photos?.[0]?.value as string) ??
          ((env.AVATAR_DICEBEAR_URL + username) as string);

        const user = {
          googleId: id,
          email: email,
          username: username,
          profileImg: profileImg,
        };

        try {
          const userExists = await User.findOne({
            where: { googleId: profile.id },
          });
          if (userExists) {
            done(null, userExists);
            return;
          }

          // The email belongs to an account created another way: don't
          // link them, tell the user how that account signs in instead
          const emailOwner = await User.findOne({ where: { email } });
          if (emailOwner) {
            done(null, false, {
              message: `email_taken_${getSignInMethod(emailOwner)}`,
            });
            return;
          }

          const newUser = await User.create(user);
          done(null, newUser);
        } catch (err) {
          done(err);
        }
      }
    )
  );

  passport.use(
    new GitHubStrategy(
      {
        clientID: env.GITHUB_CLIENT_ID,
        clientSecret: env.GITHUB_CLIENT_SECRET,
        callbackURL: env.GITHUB_CALLBACK_URL,
      },
      async (
        _accessToken: string,
        _refreshToken: string,
        profile: Profile,
        done: (err: unknown, user?: unknown, info?: { message: string }) => void
      ) => {
        const id = profile.id as string;
        const username = profile.username as string;
        const email = (
          profile.emails?.[0].value ??
          ((id + username + "@users.noreply.github.com") as string)
        ).toLowerCase();
        const profileImg =
          (profile?.photos?.[0]?.value as string) ??
          ((env.AVATAR_DICEBEAR_URL + username) as string);

        const user = {
          githubId: id,
          email: email,
          username: username,
          profileImg: profileImg,
        };

        try {
          const userExists = await User.findOne({
            where: { githubId: profile.id },
          });
          if (userExists) {
            done(null, userExists);
            return;
          }

          // The email belongs to an account created another way: don't
          // link them, tell the user how that account signs in instead
          const emailOwner = await User.findOne({ where: { email } });
          if (emailOwner) {
            done(null, false, {
              message: `email_taken_${getSignInMethod(emailOwner)}`,
            });
            return;
          }

          const newUser = await User.create(user);
          done(null, newUser);
        } catch (err) {
          done(err);
        }
      }
    )
  );
};

export default passportConfig;

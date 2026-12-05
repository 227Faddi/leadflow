import { GUEST_USER_ID } from "@leadflow/shared";
import sequelize from "../config/database.ts";
import { env } from "../config/index.ts";
import { demoLeads } from "../data/demoLeads.ts";
import Lead from "../models/Lead.ts";
import User from "../models/User.ts";

const GUEST_USERNAME = "Guest";
const GUEST_EMAIL = "guest@leadflow.buzz";

// Creates the guest account and its demo leads if they don't exist yet.
// An existing guest is left as it is.
export const ensureGuestAccount = async () => {
  try {
    await sequelize.transaction(async (transaction) => {
      const [, created] = await User.findOrCreate({
        where: { id: GUEST_USER_ID },
        defaults: {
          username: GUEST_USERNAME,
          email: GUEST_EMAIL,
          profileImg: env.AVATAR_DICEBEAR_URL + GUEST_USERNAME,
        },
        transaction,
      });
      if (created) {
        await Lead.bulkCreate(
          demoLeads.map((lead) => ({ ...lead, userId: GUEST_USER_ID })),
          { transaction }
        );
        console.log("Created the guest account with demo leads.");
      }
    });
  } catch (err) {
    console.error("Unable to create the guest account:", err);
  }
};

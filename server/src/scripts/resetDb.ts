// Deletes every user and lead, recreates the tables, then creates the guest
// account with its demo leads. Run it on purpose, never from the server:
// npm run db:reset -w @leadflow/server -- --yes
import sequelize from "../config/database.ts";
import { env } from "../config/index.ts";
import { ensureGuestAccount } from "../services/guestService.ts";

const { host, pathname } = new URL(env.DB_STRING);
const database = `${host}${pathname}`;

if (!process.argv.includes("--yes")) {
  console.error(
    `This deletes every user and lead in ${database}. Run it again with --yes to confirm.`
  );
  process.exit(1);
}

try {
  // Drops and recreates the table of every loaded model (User and Lead)
  await sequelize.sync({ force: true });
  await ensureGuestAccount();
  console.log(`Reset ${database}.`);
} finally {
  await sequelize.close();
}

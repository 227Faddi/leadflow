import app from "./app.ts";
import { connectDatabase } from "./config/database.ts";
import { env } from "./config/index.ts";
import { ensureGuestAccount } from "./services/guestService.ts";

await connectDatabase();
await ensureGuestAccount();

app.listen(env.SERVER_PORT, () => {
  console.log(`Server is running on port ${env.SERVER_PORT}`);
});

import pg from "pg";
import { Sequelize } from "sequelize";
import { env } from "./index.ts";

const sequelize = new Sequelize(env.DB_STRING, {
  dialectModule: pg,
});

export const connectDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log("Connection has been established successfully.");
    await sequelize.sync();
    console.log("Database synchronized successfully.");
  } catch (err) {
    console.error("Unable to connect to the database:", err);
  }
};

export default sequelize;

import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import morgan from "morgan";
import passport from "passport";
import { env } from "./config/index.ts";
import passportConfig from "./config/passport.ts";
import { errorHandler } from "./middleware/errorHandler.ts";
import authRoutes from "./routes/authRoutes.ts";
import leadsRoutes from "./routes/leadsRoutes.ts";
import userRoutes from "./routes/userRoutes.ts";
import { NotFoundError } from "./utils/errors.ts";

const app = express();

app.use(passport.initialize());
passportConfig(passport);

if (env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use(cookieParser());

app.use(
  cors({
    origin: env.CLIENT_URL,
    methods: "GET, POST, PUT, DELETE",
    credentials: true,
  })
);

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.use("/api/leads", leadsRoutes);
app.use("/auth", authRoutes);
app.use("/users", userRoutes);

app.use(() => {
  throw new NotFoundError("Route not found");
});

app.use(errorHandler);

export default app;

import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import env from "./config/env.js";
import swaggerSpec from "./config/swagger.js";
import authenticate from "./middleware/authenticate.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import authRouter from "./routes/authRoutes.js";
import router from "./routes/index.js";

const app = express();

const limiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
app.use(limiter);

app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get("/docs.json", (req, res) => {
  res.json(swaggerSpec);
});

app.use("/api/auth", authRouter);
app.use("/api", authenticate, router);

app.use(notFound);
app.use(errorHandler);

export default app;

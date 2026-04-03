import dotenv from "dotenv";

dotenv.config();

const env = {
  port: Number(process.env.PORT ?? 5000),
  mongoUri: process.env.MONGO_URI ?? "mongodb://127.0.0.1:27017",
  dbName: process.env.DB_NAME ?? "finance_dashboard",
  nodeEnv: process.env.NODE_ENV ?? "development",
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 15 * 60 * 1000),
  rateLimitMaxRequests: Number(process.env.RATE_LIMIT_MAX_REQUESTS ?? 200),
  jwtSecret: process.env.JWT_SECRET ?? "replace-with-strong-secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "1d",
  refreshTokenSecret:
    process.env.REFRESH_TOKEN_SECRET ?? "replace-with-strong-refresh-secret",
  refreshTokenExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN ?? "7d",
};

export default env;

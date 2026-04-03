import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import env from "../config/env.js";

const signAccessToken = (payload) => {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
};

const verifyAccessToken = (token) => {
  return jwt.verify(token, env.jwtSecret);
};

const signRefreshToken = (payload) => {
  return jwt.sign({ ...payload, jti: randomUUID() }, env.refreshTokenSecret, {
    expiresIn: env.refreshTokenExpiresIn,
  });
};

const verifyRefreshToken = (token) => {
  return jwt.verify(token, env.refreshTokenSecret);
};

export {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};

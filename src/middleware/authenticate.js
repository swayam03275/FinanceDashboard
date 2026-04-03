import { User } from "../models/User.js";
import { verifyAccessToken } from "../utils/token.js";
import asyncHandler from "./asyncHandler.js";

const authenticate = asyncHandler(async (req, res, next) => {
  const authHeader = req.header("authorization") || "";

  if (!authHeader.startsWith("Bearer ")) {
    const err = new Error("Missing or invalid authorization header");
    err.statusCode = 401;
    throw err;
  }

  const token = authHeader.slice(7).trim();

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (error) {
    const err = new Error("Invalid or expired token");
    err.statusCode = 401;
    throw err;
  }

  const user = await User.findById(decoded.sub).lean();

  if (!user) {
    const err = new Error("User no longer exists");
    err.statusCode = 401;
    throw err;
  }

  if (user.status !== "active") {
    const err = new Error("User account is inactive");
    err.statusCode = 403;
    throw err;
  }

  req.user = user;
  next();
});

export default authenticate;

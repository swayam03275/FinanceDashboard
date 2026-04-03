import asyncHandler from "../middleware/asyncHandler.js";
import SessionToken from "../models/SessionToken.js";
import { User } from "../models/User.js";
import { hashToken } from "../utils/crypto.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/token.js";

const toSafeUser = (userDoc) => ({
  _id: userDoc._id,
  name: userDoc.name,
  email: userDoc.email,
  role: userDoc.role,
  status: userDoc.status,
  createdAt: userDoc.createdAt,
  updatedAt: userDoc.updatedAt,
});

const issueAuthTokens = async (user, req) => {
  await SessionToken.deleteMany({
    user: user._id,
    $or: [{ expiresAt: { $lte: new Date() } }, { revokedAt: { $ne: null } }],
  });

  const accessToken = signAccessToken({
    sub: String(user._id),
    role: user.role,
    email: user.email,
  });

  const refreshToken = signRefreshToken({
    sub: String(user._id),
    type: "refresh",
  });

  const refreshPayload = verifyRefreshToken(refreshToken);

  await SessionToken.create({
    user: user._id,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(refreshPayload.exp * 1000),
    userAgent: req.get("user-agent") || "",
    ipAddress: req.ip || req.socket?.remoteAddress || "",
  });

  return { accessToken, refreshToken };
};

const register = asyncHandler(async (req, res) => {
  const existing = await User.findOne({ email: req.body.email }).lean();

  if (existing) {
    const err = new Error("Email is already registered");
    err.statusCode = 409;
    throw err;
  }

  const user = await User.create({
    ...req.body,
    role: "viewer",
    status: "active",
  });

  const tokens = await issueAuthTokens(user, req);

  res.status(201).json({
    ...tokens,
    user: toSafeUser(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select(
    "+password",
  );

  if (!user) {
    const err = new Error("Invalid email or password");
    err.statusCode = 401;
    throw err;
  }

  const isPasswordValid = await user.comparePassword(req.body.password);
  if (!isPasswordValid) {
    const err = new Error("Invalid email or password");
    err.statusCode = 401;
    throw err;
  }

  if (user.status !== "active") {
    const err = new Error("User account is inactive");
    err.statusCode = 403;
    throw err;
  }

  const tokens = await issueAuthTokens(user, req);

  res.json({
    ...tokens,
    user: toSafeUser(user),
  });
});

const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

const refresh = asyncHandler(async (req, res) => {
  let decoded;

  try {
    decoded = verifyRefreshToken(req.body.refreshToken);
  } catch (error) {
    const err = new Error("Invalid or expired refresh token");
    err.statusCode = 401;
    throw err;
  }

  if (decoded.type !== "refresh") {
    const err = new Error("Invalid refresh token type");
    err.statusCode = 401;
    throw err;
  }

  const tokenHash = hashToken(req.body.refreshToken);
  const session = await SessionToken.findOne({
    tokenHash,
    user: decoded.sub,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  });

  if (!session) {
    const err = new Error("Refresh session is invalid or revoked");
    err.statusCode = 401;
    throw err;
  }

  const user = await User.findById(decoded.sub);
  if (!user || user.status !== "active") {
    const err = new Error("User account is unavailable");
    err.statusCode = 403;
    throw err;
  }

  session.revokedAt = new Date();
  await session.save();

  const tokens = await issueAuthTokens(user, req);

  res.json({
    ...tokens,
    user: toSafeUser(user),
  });
});

const logout = asyncHandler(async (req, res) => {
  try {
    const decoded = verifyRefreshToken(req.body.refreshToken);
    if (decoded.type !== "refresh") {
      const err = new Error("Invalid refresh token type");
      err.statusCode = 401;
      throw err;
    }
  } catch (error) {
    const err = new Error("Invalid or expired refresh token");
    err.statusCode = 401;
    throw err;
  }

  const tokenHash = hashToken(req.body.refreshToken);

  const session = await SessionToken.findOne({
    tokenHash,
    user: req.user._id,
    revokedAt: null,
  });

  if (session) {
    session.revokedAt = new Date();
    await session.save();
  }

  res.status(204).send();
});

const logoutAll = asyncHandler(async (req, res) => {
  await SessionToken.updateMany(
    {
      user: req.user._id,
      revokedAt: null,
    },
    {
      $set: { revokedAt: new Date() },
    },
  );

  res.status(204).send();
});

export { login, logout, logoutAll, me, refresh, register };

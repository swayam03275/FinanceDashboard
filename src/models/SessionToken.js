import mongoose from "mongoose";

const sessionTokenSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },
    revokedAt: {
      type: Date,
      default: null,
      index: true,
    },
    userAgent: {
      type: String,
      default: "",
      maxlength: 300,
    },
    ipAddress: {
      type: String,
      default: "",
      maxlength: 100,
    },
  },
  { timestamps: true },
);

sessionTokenSchema.index({ user: 1, revokedAt: 1, expiresAt: 1 });

const SessionToken = mongoose.model("SessionToken", sessionTokenSchema);

export default SessionToken;

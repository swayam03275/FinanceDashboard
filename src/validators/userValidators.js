import { z } from "zod";
import { USER_ROLES, USER_STATUSES } from "../utils/constants.js";

const baseUserSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().trim().toLowerCase(),
  password: z.string().min(8).max(128),
  role: z
    .enum([USER_ROLES.VIEWER, USER_ROLES.ANALYST, USER_ROLES.ADMIN])
    .default(USER_ROLES.VIEWER),
  status: z
    .enum([USER_STATUSES.ACTIVE, USER_STATUSES.INACTIVE])
    .default(USER_STATUSES.ACTIVE),
});

const createUserSchema = baseUserSchema;

const updateUserSchema = baseUserSchema
  .partial()
  .refine(
    (payload) => Object.keys(payload).length > 0,
    "At least one field is required for update",
  );

export { createUserSchema, updateUserSchema };

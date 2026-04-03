import { z } from "zod";
import { RECORD_TYPES } from "../utils/constants.js";

const dateSchema = z.coerce.date();

const baseRecordSchema = z.object({
  amount: z.number().positive(),
  type: z.enum([RECORD_TYPES.INCOME, RECORD_TYPES.EXPENSE]),
  category: z.string().trim().min(1).max(100),
  date: dateSchema,
  notes: z.string().trim().max(500).optional().default(""),
});

const createRecordSchema = baseRecordSchema;

const updateRecordSchema = baseRecordSchema
  .partial()
  .refine(
    (payload) => Object.keys(payload).length > 0,
    "At least one field is required for update",
  );

const recordQuerySchema = z
  .object({
    type: z.enum([RECORD_TYPES.INCOME, RECORD_TYPES.EXPENSE]).optional(),
    category: z.string().trim().min(1).max(100).optional(),
    search: z.string().trim().min(1).max(100).optional(),
    minAmount: z.coerce.number().nonnegative().optional(),
    maxAmount: z.coerce.number().nonnegative().optional(),
    startDate: dateSchema.optional(),
    endDate: dateSchema.optional(),
    sortBy: z.enum(["date", "amount", "createdAt"]).default("date"),
    sortOrder: z.enum(["asc", "desc"]).default("desc"),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    includeDeleted: z.coerce.boolean().optional().default(false),
  })
  .refine(
    (payload) => {
      if (payload.startDate && payload.endDate) {
        return payload.startDate <= payload.endDate;
      }
      return true;
    },
    {
      message: "startDate must be less than or equal to endDate",
      path: ["startDate"],
    },
  )
  .refine(
    (payload) => {
      if (
        typeof payload.minAmount === "number" &&
        typeof payload.maxAmount === "number"
      ) {
        return payload.minAmount <= payload.maxAmount;
      }
      return true;
    },
    {
      message: "minAmount must be less than or equal to maxAmount",
      path: ["minAmount"],
    },
  );

const summaryQuerySchema = z
  .object({
    startDate: dateSchema.optional(),
    endDate: dateSchema.optional(),
    groupBy: z.enum(["month", "week"]).default("month"),
  })
  .refine(
    (payload) => {
      if (payload.startDate && payload.endDate) {
        return payload.startDate <= payload.endDate;
      }
      return true;
    },
    {
      message: "startDate must be less than or equal to endDate",
      path: ["startDate"],
    },
  );

export {
  createRecordSchema,
  recordQuerySchema,
  summaryQuerySchema,
  updateRecordSchema,
};

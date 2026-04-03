import { Router } from "express";
import {
  createRecord,
  deleteRecord,
  getRecordById,
  listRecords,
  updateRecord,
} from "../controllers/recordController.js";
import authorize from "../middleware/authorize.js";
import validate from "../middleware/validate.js";
import {
  createRecordSchema,
  recordQuerySchema,
  updateRecordSchema,
} from "../validators/recordValidators.js";

const recordRouter = Router();

recordRouter.get(
  "/",
  authorize("analyst", "admin"),
  validate(recordQuerySchema, "query"),
  listRecords,
);
recordRouter.post(
  "/",
  authorize("analyst", "admin"),
  validate(createRecordSchema),
  createRecord,
);
recordRouter.get("/:id", authorize("analyst", "admin"), getRecordById);
recordRouter.patch(
  "/:id",
  authorize("analyst", "admin"),
  validate(updateRecordSchema),
  updateRecord,
);
recordRouter.delete("/:id", authorize("analyst", "admin"), deleteRecord);

export default recordRouter;

import { Router } from "express";
import { getDashboardSummary } from "../controllers/summaryController.js";
import authorize from "../middleware/authorize.js";
import validate from "../middleware/validate.js";
import { summaryQuerySchema } from "../validators/recordValidators.js";

const summaryRouter = Router();

summaryRouter.get(
  "/",
  authorize("analyst", "admin", "viewer"),
  validate(summaryQuerySchema, "query"),
  getDashboardSummary,
);

export default summaryRouter;

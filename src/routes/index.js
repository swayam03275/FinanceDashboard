import { Router } from "express";
import recordRouter from "./recordRoutes.js";
import summaryRouter from "./summaryRoutes.js";
import userRouter from "./userRoutes.js";

const router = Router();

router.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

router.use("/users", userRouter);
router.use("/records", recordRouter);
router.use("/summaries", summaryRouter);

export default router;

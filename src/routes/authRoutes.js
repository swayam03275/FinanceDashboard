import { Router } from "express";
import {
  login,
  logout,
  logoutAll,
  me,
  refresh,
  register,
} from "../controllers/authController.js";
import authenticate from "../middleware/authenticate.js";
import validate from "../middleware/validate.js";
import {
  loginSchema,
  refreshTokenSchema,
  registerSchema,
} from "../validators/authValidators.js";

const authRouter = Router();

authRouter.post("/register", validate(registerSchema), register);
authRouter.post("/login", validate(loginSchema), login);
authRouter.post("/refresh", validate(refreshTokenSchema), refresh);
authRouter.get("/me", authenticate, me);
authRouter.post("/logout", authenticate, validate(refreshTokenSchema), logout);
authRouter.post("/logout-all", authenticate, logoutAll);

export default authRouter;

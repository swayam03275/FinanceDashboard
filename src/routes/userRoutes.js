import { Router } from "express";
import {
  createUser,
  deleteUser,
  getUserById,
  listUsers,
  updateUser,
} from "../controllers/userController.js";
import authorize from "../middleware/authorize.js";
import validate from "../middleware/validate.js";
import {
  createUserSchema,
  updateUserSchema,
} from "../validators/userValidators.js";

const userRouter = Router();

userRouter.get("/", authorize("admin"), listUsers);
userRouter.post(
  "/",
  authorize("admin"),
  validate(createUserSchema),
  createUser,
);
userRouter.get("/:id", authorize("admin"), getUserById);
userRouter.patch(
  "/:id",
  authorize("admin"),
  validate(updateUserSchema),
  updateUser,
);
userRouter.delete("/:id", authorize("admin"), deleteUser);

export default userRouter;

import { Router } from "express";
import { authenticate } from "../../middlewares/auth.js";
import { requireRole } from "../../middlewares/rbac.js";
import { validate } from "../../middlewares/validate.js";
import { ROLES } from "../../config/constants.js";
import { createUserSchema, updateUserSchema } from "./users.schema.js";
import * as usersController from "./users.controller.js";

const router = Router();

router.use(authenticate, requireRole(ROLES.ADMIN));

router.get("/", usersController.listUsers);
router.post("/", validate(createUserSchema), usersController.createUser);
router.patch("/:id", validate(updateUserSchema), usersController.updateUser);

export default router;

import { Router } from "express";
import { authenticate } from "../../middlewares/auth.js";
import { requireRole } from "../../middlewares/rbac.js";
import { validate } from "../../middlewares/validate.js";
import { ROLES } from "../../config/constants.js";
import { upsertSettingsSchema } from "./settings.schema.js";
import * as settingsController from "./settings.controller.js";

const router = Router();

router.use(authenticate, requireRole(ROLES.ADMIN));

router.get("/", settingsController.listSettings);
router.put("/", validate(upsertSettingsSchema), settingsController.upsertSettings);

export default router;

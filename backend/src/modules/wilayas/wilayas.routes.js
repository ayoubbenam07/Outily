import { Router } from "express";
import { authenticate } from "../../middlewares/auth.js";
import { requireRole } from "../../middlewares/rbac.js";
import { validate } from "../../middlewares/validate.js";
import { ROLES } from "../../config/constants.js";
import { bulkUpdateWilayasSchema, updateWilayaSchema } from "./wilayas.schema.js";
import * as wilayasController from "./wilayas.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", requireRole(ROLES.ADMIN, ROLES.CONFIRMATEUR), wilayasController.listAll);
router.patch(
  "/bulk",
  requireRole(ROLES.ADMIN),
  validate(bulkUpdateWilayasSchema),
  wilayasController.bulkUpdate
);
router.patch(
  "/:code",
  requireRole(ROLES.ADMIN),
  validate(updateWilayaSchema),
  wilayasController.updateOne
);

export default router;

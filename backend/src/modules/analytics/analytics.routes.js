import { Router } from "express";
import { authenticate } from "../../middlewares/auth.js";
import { requireRole } from "../../middlewares/rbac.js";
import { validate } from "../../middlewares/validate.js";
import { ROLES } from "../../config/constants.js";
import { dateRangeOnlySchema, utmAnalyticsSchema } from "./analytics.schema.js";
import * as analyticsController from "./analytics.controller.js";

const router = Router();

router.use(authenticate, requireRole(ROLES.ADMIN));

router.get("/utm", validate(utmAnalyticsSchema), analyticsController.getUtm);
router.get("/delivery-modes", validate(dateRangeOnlySchema), analyticsController.getDeliveryModes);
router.get("/cancel-reasons", validate(dateRangeOnlySchema), analyticsController.getCancelReasons);
router.get(
  "/staff-performance",
  validate(dateRangeOnlySchema),
  analyticsController.getStaffPerformance
);

export default router;

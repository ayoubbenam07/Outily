import { Router } from "express";
import { authenticate } from "../../middlewares/auth.js";
import { requireRole } from "../../middlewares/rbac.js";
import { validate } from "../../middlewares/validate.js";
import { ROLES } from "../../config/constants.js";
import {
  funnelChartQuerySchema,
  kpisQuerySchema,
  topWilayasQuerySchema,
} from "./overview.schema.js";
import * as overviewController from "./overview.controller.js";

const router = Router();

router.use(authenticate, requireRole(ROLES.ADMIN, ROLES.CONFIRMATEUR));

router.get("/kpis", validate(kpisQuerySchema), overviewController.getKpis);
router.get("/funnel-chart", validate(funnelChartQuerySchema), overviewController.getFunnelChart);
router.get("/action-queue", overviewController.getActionQueue);
router.get("/top-wilayas", validate(topWilayasQuerySchema), overviewController.getTopWilayas);

export default router;

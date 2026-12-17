import { Router } from "express";
import { authenticate } from "../../middlewares/auth.js";
import { requireRole } from "../../middlewares/rbac.js";
import { validate } from "../../middlewares/validate.js";
import { ROLES } from "../../config/constants.js";
import {
  carrierWebhookSchema,
  labelsSchema,
  listReturnsSchema,
  pushCarrierSchema,
  readyOrdersQuerySchema,
  resolveReturnSchema,
} from "./shipping.schema.js";
import * as shippingController from "./shipping.controller.js";

const router = Router();

// Public carrier webhook secured by signature header
router.post(
  "/webhook/:carrier",
  validate(carrierWebhookSchema),
  shippingController.carrierWebhook
);

router.use(authenticate, requireRole(ROLES.ADMIN, ROLES.CONFIRMATEUR));

router.get("/ready", validate(readyOrdersQuerySchema), shippingController.listReady);
router.post("/push-carrier", validate(pushCarrierSchema), shippingController.pushCarrier);
router.post("/labels", validate(labelsSchema), shippingController.generateLabels);
router.get("/returns", validate(listReturnsSchema), shippingController.listReturns);
router.post(
  "/returns/:orderId/resolve",
  validate(resolveReturnSchema),
  shippingController.resolveReturn
);

export default router;

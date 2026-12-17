import { Router } from "express";
import { authenticate } from "../../middlewares/auth.js";
import { requireRole } from "../../middlewares/rbac.js";
import { validate } from "../../middlewares/validate.js";
import { ROLES } from "../../config/constants.js";
import {
  addOrderNoteSchema,
  bulkStatusSchema,
  createManualOrderSchema,
  listOrdersSchema,
  orderIdParamSchema,
  updateOrderSchema,
  updateOrderStatusSchema,
} from "./orders.schema.js";
import * as ordersController from "./orders.controller.js";

const router = Router();

router.use(authenticate, requireRole(ROLES.ADMIN, ROLES.CONFIRMATEUR));

router.get("/export", validate(listOrdersSchema), ordersController.exportOrders);
router.post("/bulk-status", validate(bulkStatusSchema), ordersController.bulkUpdateStatus);

router.get("/", validate(listOrdersSchema), ordersController.listOrders);
router.post("/", validate(createManualOrderSchema), ordersController.createManualOrder);
router.get("/:id", validate(orderIdParamSchema), ordersController.getOrderDetails);
router.patch("/:id", validate(updateOrderSchema), ordersController.updateOrder);
router.patch("/:id/status", validate(updateOrderStatusSchema), ordersController.updateOrderStatus);
router.post("/:id/notes", validate(addOrderNoteSchema), ordersController.addOrderNote);

export default router;

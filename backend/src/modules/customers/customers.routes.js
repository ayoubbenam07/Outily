import { Router } from "express";
import { authenticate } from "../../middlewares/auth.js";
import { requireRole } from "../../middlewares/rbac.js";
import { validate } from "../../middlewares/validate.js";
import { ROLES } from "../../config/constants.js";
import {
  customerIdParamSchema,
  listCustomersSchema,
  toggleBlacklistSchema,
} from "./customers.schema.js";
import * as customersController from "./customers.controller.js";

const router = Router();

router.use(authenticate);

router.get(
  "/",
  requireRole(ROLES.ADMIN, ROLES.CONFIRMATEUR),
  validate(listCustomersSchema),
  customersController.listCustomers
);
router.get(
  "/:id",
  requireRole(ROLES.ADMIN, ROLES.CONFIRMATEUR),
  validate(customerIdParamSchema),
  customersController.getCustomerById
);
router.patch(
  "/:id/blacklist",
  requireRole(ROLES.ADMIN),
  validate(toggleBlacklistSchema),
  customersController.toggleBlacklist
);

export default router;

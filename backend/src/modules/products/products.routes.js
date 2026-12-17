import { Router } from "express";
import { authenticate } from "../../middlewares/auth.js";
import { requireRole } from "../../middlewares/rbac.js";
import { validate } from "../../middlewares/validate.js";
import { ROLES } from "../../config/constants.js";
import {
  adjustStockSchema,
  createProductSchema,
  productIdParamSchema,
  updateProductSchema,
} from "./products.schema.js";
import * as productsController from "./products.controller.js";

const router = Router();

router.use(authenticate);

router.get(
  "/",
  requireRole(ROLES.ADMIN, ROLES.CONFIRMATEUR),
  productsController.listProducts
);
router.get(
  "/:id",
  requireRole(ROLES.ADMIN, ROLES.CONFIRMATEUR),
  validate(productIdParamSchema),
  productsController.getProductById
);

router.post("/", requireRole(ROLES.ADMIN), validate(createProductSchema), productsController.createProduct);
router.patch("/:id", requireRole(ROLES.ADMIN), validate(updateProductSchema), productsController.updateProduct);
router.patch(
  "/:id/stock",
  requireRole(ROLES.ADMIN),
  validate(adjustStockSchema),
  productsController.adjustStock
);
router.delete(
  "/:id",
  requireRole(ROLES.ADMIN),
  validate(productIdParamSchema),
  productsController.deleteProduct
);

export default router;

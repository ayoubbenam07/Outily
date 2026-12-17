import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { orderCreateLimiter } from "../../middlewares/rateLimit.js";
import {
  createStoreOrderSchema,
  getStoreProductBySlugSchema,
  listStoreProductsSchema,
  trackOrderSchema,
} from "./store.schema.js";
import * as storeController from "./store.controller.js";

const router = Router();

router.get("/products", validate(listStoreProductsSchema), storeController.listProducts);
router.get(
  "/products/:slug",
  validate(getStoreProductBySlugSchema),
  storeController.getProductBySlug
);
router.get("/wilayas", storeController.listWilayas);
router.post(
  "/orders",
  orderCreateLimiter,
  validate(createStoreOrderSchema),
  storeController.createOrder
);
router.get("/orders/track", validate(trackOrderSchema), storeController.trackOrder);
router.get("/settings", storeController.getSettings);

export default router;

import { Router } from "express";
import { authenticate } from "../../middlewares/auth.js";
import { requireRole } from "../../middlewares/rbac.js";
import { validate } from "../../middlewares/validate.js";
import { ROLES } from "../../config/constants.js";
import {
  adSpendQuerySchema,
  createAdSpendSchema,
  createExpenseSchema,
  createPayoutSchema,
  expensesQuerySchema,
  idParamSchema,
  pnlQuerySchema,
  updateAdSpendSchema,
  updateExpenseSchema,
  updatePayoutSchema,
} from "./finance.schema.js";
import * as financeController from "./finance.controller.js";

const router = Router();

router.use(authenticate, requireRole(ROLES.ADMIN));

router.get("/pnl", validate(pnlQuerySchema), financeController.getPnl);

router.get("/ad-spend", validate(adSpendQuerySchema), financeController.listAdSpend);
router.post("/ad-spend", validate(createAdSpendSchema), financeController.createAdSpend);
router.patch("/ad-spend/:id", validate(updateAdSpendSchema), financeController.updateAdSpend);
router.delete("/ad-spend/:id", validate(idParamSchema), financeController.deleteAdSpend);

router.get("/payouts", financeController.listPayouts);
router.post("/payouts", validate(createPayoutSchema), financeController.createPayout);
router.patch("/payouts/:id", validate(updatePayoutSchema), financeController.updatePayout);

router.get("/expenses", validate(expensesQuerySchema), financeController.listExpenses);
router.post("/expenses", validate(createExpenseSchema), financeController.createExpense);
router.patch("/expenses/:id", validate(updateExpenseSchema), financeController.updateExpense);
router.delete("/expenses/:id", validate(idParamSchema), financeController.deleteExpense);

export default router;

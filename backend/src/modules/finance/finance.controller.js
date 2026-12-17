import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendCreated, sendSuccess } from "../../utils/apiResponse.js";
import * as financeService from "./finance.service.js";

export const getPnl = asyncHandler(async (req, res) => {
  const data = await financeService.getPnl(req.validated.query);
  return sendSuccess(res, data);
});

export const listAdSpend = asyncHandler(async (req, res) => {
  const data = await financeService.listAdSpend(req.validated.query);
  return sendSuccess(res, data);
});

export const createAdSpend = asyncHandler(async (req, res) => {
  const data = await financeService.createAdSpend(req.body);
  return sendCreated(res, data);
});

export const updateAdSpend = asyncHandler(async (req, res) => {
  const data = await financeService.updateAdSpend(req.params.id, req.body);
  return sendSuccess(res, data);
});

export const deleteAdSpend = asyncHandler(async (req, res) => {
  const data = await financeService.deleteAdSpend(req.params.id);
  return sendSuccess(res, data);
});

export const listPayouts = asyncHandler(async (_req, res) => {
  const data = await financeService.listPayouts();
  return sendSuccess(res, data);
});

export const createPayout = asyncHandler(async (req, res) => {
  const data = await financeService.createPayout(req.body);
  return sendCreated(res, data);
});

export const updatePayout = asyncHandler(async (req, res) => {
  const data = await financeService.updatePayout(req.params.id, req.body);
  return sendSuccess(res, data);
});

export const listExpenses = asyncHandler(async (req, res) => {
  const data = await financeService.listExpenses(req.validated.query);
  return sendSuccess(res, data);
});

export const createExpense = asyncHandler(async (req, res) => {
  const data = await financeService.createExpense(req.body);
  return sendCreated(res, data);
});

export const updateExpense = asyncHandler(async (req, res) => {
  const data = await financeService.updateExpense(req.params.id, req.body);
  return sendSuccess(res, data);
});

export const deleteExpense = asyncHandler(async (req, res) => {
  const data = await financeService.deleteExpense(req.params.id);
  return sendSuccess(res, data);
});

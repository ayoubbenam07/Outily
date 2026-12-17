import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendCreated, sendPaginated, sendSuccess } from "../../utils/apiResponse.js";
import * as ordersService from "./orders.service.js";

export const listOrders = asyncHandler(async (req, res) => {
  const result = await ordersService.listOrders(req.validated.query, req.user.role);
  return sendSuccess(
    res,
    { orders: result.orders, statusCounts: result.statusCounts },
    200,
    {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: Math.max(1, Math.ceil(result.total / result.limit)),
    }
  );
});

export const getOrderDetails = asyncHandler(async (req, res) => {
  const order = await ordersService.getOrderDetails(req.params.id, req.user.role);
  return sendSuccess(res, order);
});

export const createManualOrder = asyncHandler(async (req, res) => {
  const order = await ordersService.createManualOrder(req.body, req.user.id);
  return sendCreated(res, order);
});

export const updateOrder = asyncHandler(async (req, res) => {
  const order = await ordersService.updateOrder(
    req.params.id,
    req.body,
    req.user.id,
    req.user.role
  );
  return sendSuccess(res, order);
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await ordersService.updateOrderStatus(req.params.id, req.body, req.user.id);
  return sendSuccess(res, order);
});

export const addOrderNote = asyncHandler(async (req, res) => {
  const log = await ordersService.addOrderNote(req.params.id, req.body.note, req.user.id);
  return sendCreated(res, log);
});

export const bulkUpdateStatus = asyncHandler(async (req, res) => {
  const result = await ordersService.bulkUpdateStatus(req.body, req.user.id);
  return sendSuccess(res, result);
});

export const exportOrders = asyncHandler(async (req, res) => {
  const csv = await ordersService.exportOrdersCsv(req.validated.query);
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="outily-orders-${new Date().toISOString().slice(0, 10)}.csv"`
  );
  return res.status(200).send(csv);
});

import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendCreated, sendSuccess } from "../../utils/apiResponse.js";
import * as productsService from "./products.service.js";

export const listProducts = asyncHandler(async (req, res) => {
  const products = await productsService.listProducts(req.user.role);
  return sendSuccess(res, products);
});

export const getProductById = asyncHandler(async (req, res) => {
  const product = await productsService.getProductById(req.params.id, req.user.role);
  return sendSuccess(res, product);
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await productsService.createProduct(req.body);
  return sendCreated(res, product);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await productsService.updateProduct(req.params.id, req.body);
  return sendSuccess(res, product);
});

export const adjustStock = asyncHandler(async (req, res) => {
  const product = await productsService.adjustProductStock(req.params.id, req.body);
  return sendSuccess(res, product);
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const result = await productsService.deleteOrArchiveProduct(req.params.id);
  return sendSuccess(res, result);
});

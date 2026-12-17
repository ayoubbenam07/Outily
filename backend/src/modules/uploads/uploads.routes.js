import { Router } from "express";
import multer from "multer";
import { authenticate } from "../../middlewares/auth.js";
import { requireRole } from "../../middlewares/rbac.js";
import { validate } from "../../middlewares/validate.js";
import { ROLES } from "../../config/constants.js";
import { AppError } from "../../utils/AppError.js";
import {
  deleteImageSchema,
  signatureQuerySchema,
  uploadImageBodySchema,
} from "./uploads.schema.js";
import * as uploadsController from "./uploads.controller.js";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 4 * 1024 * 1024, // 4 MB (compatible with Vercel serverless body limit)
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(
        new AppError(
          400,
          "INVALID_FILE_TYPE",
          "Format d'image non supporté. Utilisez JPEG, PNG, WebP ou AVIF."
        )
      );
    }
    cb(null, true);
  },
});

const router = Router();

router.use(authenticate, requireRole(ROLES.ADMIN));

router.get("/signature", validate(signatureQuerySchema), uploadsController.getSignature);
router.post(
  "/image",
  upload.single("image"),
  validate(uploadImageBodySchema),
  uploadsController.uploadImage
);
router.delete("/image", validate(deleteImageSchema), uploadsController.deleteImage);

export default router;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const upload_middleware_1 = require("../middleware/upload.middleware");
const auth_middleware_1 = require("../middleware/auth.middleware");
const storage_1 = require("../utils/storage");
const response_1 = require("../utils/response");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticate);
router.post('/', upload_middleware_1.upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return (0, response_1.sendError)(res, 'No file uploaded', 400);
        }
        const uploaded = await storage_1.storageService.uploadFile(req.file);
        return (0, response_1.sendSuccess)(res, uploaded, 'File uploaded successfully', 201);
    }
    catch (err) {
        return (0, response_1.sendError)(res, err.message, 400);
    }
});
exports.default = router;

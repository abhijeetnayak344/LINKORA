"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendError = exports.sendSuccess = void 0;
const sendSuccess = (res, data, message = 'Success', statusCode = 200, meta) => {
    return res.status(statusCode).json({
        success: true,
        message,
        data,
        meta,
    });
};
exports.sendSuccess = sendSuccess;
const sendError = (res, error = 'An error occurred', statusCode = 400, message) => {
    return res.status(statusCode).json({
        success: false,
        message: message || (typeof error === 'string' ? error : 'Request failed'),
        error: typeof error === 'string' ? error : error?.message || 'Error',
    });
};
exports.sendError = sendError;

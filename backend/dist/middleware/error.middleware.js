"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const response_1 = require("../utils/response");
const errorHandler = (err, _req, res, _next) => {
    console.error('[Unhandled Error]:', err);
    const statusCode = err.statusCode || err.status || 500;
    const message = err.message || 'Internal Server Error';
    (0, response_1.sendError)(res, process.env.NODE_ENV === 'production' ? 'Internal server error' : message, statusCode, message);
};
exports.errorHandler = errorHandler;

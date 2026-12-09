"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const zod_1 = require("zod");
const response_1 = require("../utils/response");
const validate = (schema) => {
    return async (req, res, next) => {
        try {
            const parsed = await schema.parseAsync({
                body: req.body,
                query: req.query,
                params: req.params,
            });
            // Assign back sanitized/transformed values
            req.body = parsed.body ?? req.body;
            req.query = parsed.query ?? req.query;
            req.params = parsed.params ?? req.params;
            next();
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                const issues = error.errors.map((e) => ({
                    field: e.path.join('.').replace(/^body\./, ''),
                    message: e.message,
                }));
                const summary = issues.map((i) => i.message).join(' • ') || 'Validation failed';
                (0, response_1.sendError)(res, summary, 422, summary);
                return;
            }
            (0, response_1.sendError)(res, 'Invalid request data', 400);
        }
    };
};
exports.validate = validate;

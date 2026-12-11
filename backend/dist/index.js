"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.server = exports.app = void 0;
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const config_1 = require("./config");
const socket_manager_1 = require("./sockets/socket.manager");
const error_middleware_1 = require("./middleware/error.middleware");
// Module Routes
const auth_routes_1 = __importDefault(require("./modules/auth/auth.routes"));
const users_routes_1 = __importDefault(require("./modules/users/users.routes"));
const friends_routes_1 = __importDefault(require("./modules/friends/friends.routes"));
const servers_routes_1 = __importDefault(require("./modules/servers/servers.routes"));
const channels_routes_1 = __importDefault(require("./modules/channels/channels.routes"));
const messages_routes_1 = __importDefault(require("./modules/messages/messages.routes"));
const conversations_routes_1 = __importDefault(require("./modules/messages/conversations.routes"));
const statuses_routes_1 = __importDefault(require("./modules/statuses/statuses.routes"));
const rewards_routes_1 = __importDefault(require("./modules/rewards/rewards.routes"));
const couples_routes_1 = __importDefault(require("./modules/couples/couples.routes"));
const notifications_routes_1 = __importDefault(require("./modules/notifications/notifications.routes"));
const calls_routes_1 = __importDefault(require("./modules/calls/calls.routes"));
const admin_routes_1 = __importDefault(require("./modules/admin/admin.routes"));
const upload_routes_1 = __importDefault(require("./routes/upload.routes"));
const app = (0, express_1.default)();
exports.app = app;
const server = http_1.default.createServer(app);
exports.server = server;
// Initialize WebSockets
const socketManager = new socket_manager_1.SocketManager(server, config_1.config.clientUrl);
app.set('socketManager', socketManager);
// Security & Parsing Middleware
app.use((0, helmet_1.default)({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
        directives: {
            ...helmet_1.default.contentSecurityPolicy.getDefaultDirectives(),
            'img-src': ["'self'", 'data:', 'blob:', 'https:'],
            'media-src': ["'self'", 'data:', 'blob:', 'https:'],
        },
    },
}));
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        if (!origin ||
            origin === config_1.config.clientUrl ||
            origin.endsWith('.vercel.app') ||
            origin === 'http://localhost:3000' ||
            origin === 'http://localhost:5000') {
            callback(null, true);
        }
        else {
            callback(null, false);
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));
app.use((0, cookie_parser_1.default)());
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
// Global Rate Limiting
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 1000,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api', limiter);
// Serve static uploads
app.use('/uploads', express_1.default.static(path_1.default.resolve(__dirname, '../uploads')));
// Serve frontend production build if available (for local monolith mode)
const frontendDist = path_1.default.resolve(__dirname, '../../frontend/dist');
const frontendIndex = path_1.default.resolve(frontendDist, 'index.html');
const hasFrontendBundle = fs_1.default.existsSync(frontendIndex);
if (hasFrontendBundle) {
    app.use(express_1.default.static(frontendDist));
}
// Health check
app.get('/api/health', (_req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        service: 'LINKORA API',
        version: '1.0.0',
    });
});
// Mount Routes
app.use('/api/auth', auth_routes_1.default);
app.use('/api/users', users_routes_1.default);
app.use('/api/friends', friends_routes_1.default);
app.use('/api/servers', servers_routes_1.default);
app.use('/api/channels', channels_routes_1.default);
app.use('/api/messages', messages_routes_1.default);
app.use('/api/conversations', conversations_routes_1.default);
app.use('/api/statuses', statuses_routes_1.default);
app.use('/api/rewards', rewards_routes_1.default);
app.use('/api/couples', couples_routes_1.default);
app.use('/api/notifications', notifications_routes_1.default);
app.use('/api/calls', calls_routes_1.default);
app.use('/api/admin', admin_routes_1.default);
app.use('/api/upload', upload_routes_1.default);
// Fallback to frontend index.html for SPA client-side routes in monolith mode
app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/socket.io') || req.path.startsWith('/uploads')) {
        return next();
    }
    if (hasFrontendBundle) {
        return res.sendFile(frontendIndex);
    }
    return res.status(404).json({ success: false, message: 'Route not found' });
});
// Error Handler
app.use(error_middleware_1.errorHandler);
// Start Server locally (Vercel serverless invokes exported Express app directly)
if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
    server.listen(config_1.config.port, () => {
        console.log(`🚀 LINKORA API Server running on port ${config_1.config.port}`);
        console.log(`📡 WebSocket Gateway ready at ws://localhost:${config_1.config.port}`);
        console.log(`🌐 Allowed Client URL: ${config_1.config.clientUrl}`);
    });
}
exports.default = app;

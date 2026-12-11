import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';

import { config } from './config';
import { SocketManager } from './sockets/socket.manager';
import { errorHandler } from './middleware/error.middleware';

// Module Routes
import authRoutes from './modules/auth/auth.routes';
import usersRoutes from './modules/users/users.routes';
import friendsRoutes from './modules/friends/friends.routes';
import serversRoutes from './modules/servers/servers.routes';
import channelsRoutes from './modules/channels/channels.routes';
import messagesRoutes from './modules/messages/messages.routes';
import conversationsRoutes from './modules/messages/conversations.routes';
import statusesRoutes from './modules/statuses/statuses.routes';
import rewardsRoutes from './modules/rewards/rewards.routes';
import couplesRoutes from './modules/couples/couples.routes';
import notificationsRoutes from './modules/notifications/notifications.routes';
import callsRoutes from './modules/calls/calls.routes';
import adminRoutes from './modules/admin/admin.routes';
import uploadRoutes from './routes/upload.routes';

const app = express();
const server = http.createServer(app);

// Initialize WebSockets
const socketManager = new SocketManager(server, config.clientUrl);
app.set('socketManager', socketManager);

// Security & Parsing Middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        'img-src': ["'self'", 'data:', 'blob:', 'https:'],
        'media-src': ["'self'", 'data:', 'blob:', 'https:'],
      },
    },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        origin === config.clientUrl ||
        origin.endsWith('.vercel.app') ||
        origin === 'http://localhost:3000' ||
        origin === 'http://localhost:5000'
      ) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Global Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api', limiter);

// Serve static uploads
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

// Serve frontend production build if available (for local monolith mode)
const frontendDist = path.resolve(__dirname, '../../frontend/dist');
const frontendIndex = path.resolve(frontendDist, 'index.html');
const hasFrontendBundle = fs.existsSync(frontendIndex);
if (hasFrontendBundle) {
  app.use(express.static(frontendDist));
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
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/friends', friendsRoutes);
app.use('/api/servers', serversRoutes);
app.use('/api/channels', channelsRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/conversations', conversationsRoutes);
app.use('/api/statuses', statusesRoutes);
app.use('/api/rewards', rewardsRoutes);
app.use('/api/couples', couplesRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/calls', callsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoutes);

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
app.use(errorHandler);

// Start Server locally (Vercel serverless invokes exported Express app directly)
if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  server.listen(config.port, () => {
    console.log(`🚀 LINKORA API Server running on port ${config.port}`);
    console.log(`📡 WebSocket Gateway ready at ws://localhost:${config.port}`);
    console.log(`🌐 Allowed Client URL: ${config.clientUrl}`);
  });
}

export default app;
export { app, server };

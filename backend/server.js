import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import path from 'path';

import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import invitationRoutes from './routes/invitationRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import mediaRoutes from './routes/mediaRoutes.js';
import { initSocketHandler } from './socket/socketHandler.js';
import { startCleanupJob, setIoInstance } from './jobs/cleanupJob.js';
import { apiLimiter } from './middleware/rateLimiter.js';

dotenv.config();

// Connect to Database
await connectDB();

const app = express();
app.set('trust proxy', 1);
const server = http.createServer(app);

// Allowed origins
const configuredOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173,https://SmokerX.com')
  .split(',')
  .map((origin) => origin.trim());

// Middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);
      const lowerOrigin = origin.toLowerCase();
      if (
        configuredOrigins.includes(origin) ||
        lowerOrigin.includes('smokerx.com') ||
        lowerOrigin.includes('localhost')
      ) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS policy'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-guest-id', 'x-guest-name', 'x-guest-avatar'],
  })
);

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));
app.use(cookieParser());

// Apply rate limiting to all API endpoints
app.use('/api', apiLimiter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    app: 'smokerX private chat Backend',
    timestamp: new Date().toISOString(),
    domain: process.env.PRODUCTION_DOMAIN || 'https://SmokerX.com',
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/join', invitationRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/media', mediaRoutes);

// 404 Route handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.originalUrl} does not exist.`,
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Error Handler]', err);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// Socket.IO Setup
const io = new Server(server, {
  cors: {
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const lowerOrigin = origin.toLowerCase();
      if (
        configuredOrigins.includes(origin) ||
        lowerOrigin.includes('smokerx.com') ||
        lowerOrigin.includes('localhost')
      ) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
  },
  pingTimeout: 30000,
  pingInterval: 10000,
});

// Initialize Socket event handlers
initSocketHandler(io);

// Provide io instance to cleanup background job & start cleanup cycle
setIoInstance(io);
const cleanupTimer = startCleanupJob(10000);

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('[Server] SIGTERM received. Shutting down gracefully...');
  clearInterval(cleanupTimer);
  server.close(() => {
    console.log('[Server] Process terminated.');
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`[Server] smokerX private chat backend running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  console.log(`[Server] Production Domain: ${process.env.PRODUCTION_DOMAIN || 'https://SmokerX.com'}`);
});

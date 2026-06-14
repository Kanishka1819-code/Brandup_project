require('dotenv').config();

// Auto-fallback to mock mongoose if MongoDB is local (since MongoDB service is not present)
if (process.env.USE_MOCK_DB === 'true' || !process.env.MONGODB_URI || process.env.MONGODB_URI.includes('localhost') || process.env.MONGODB_URI.includes('127.0.0.1')) {
  console.log('💡 [Mock DB] Local MongoDB not detected/configured. Activating JSON file database fallback.');
  const mockMongoose = require('./src/utils/mockMongoose');
  require.cache[require.resolve('mongoose')] = {
    exports: mockMongoose
  };
}

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Security Middleware ───────────────────────────────────────────────────────
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: false,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: { success: false, message: 'Too many requests, please try again later' },
});
app.use('/api', limiter);

// Auth rate limit (stricter)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many login attempts, please try again later' },
});

// ─── Core Middleware ───────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Request Logging ──────────────────────────────────────────────────────────
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${new Date().toISOString()} ${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
  });
  next();
});

// ─── Routes ───────────────────────────────────────────────────────────────────
const authRoutes = require('./src/routes/v1/auth');
const activityRoutes = require('./src/routes/v1/activity');
const adminRoutes = require('./src/routes/v1/admin');

app.use('/api/v1/auth', authLimiter, authRoutes);
app.use('/api/v1/activity', activityRoutes);
app.use('/api/v1/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'OK', timestamp: new Date().toISOString(), version: '1.0.0' });
});

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.path} not found` });
});

// ─── Error Handler ─────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
  });
});

// ─── Database Connection & Start ──────────────────────────────────────────────
const startServer = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/toolnova';
    await mongoose.connect(mongoUri);
    console.log('✅ MongoDB connected');

    app.listen(PORT, () => {
      console.log(`🚀 ToolNova AI Server running on http://localhost:${PORT}`);
      console.log(`📋 Health: http://localhost:${PORT}/api/health`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', async () => {
  if (mongoose.connection && mongoose.connection.close) {
    await mongoose.connection.close();
  }
  process.exit(0);
});

if (!process.env.VERCEL) {
  startServer();
} else {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/toolnova';
  mongoose.connect(mongoUri).catch(err => console.error('MongoDB connect error:', err));
}

module.exports = app;

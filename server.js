const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');

require('dotenv').config();

const {
  testDatabaseConnection,
  initializeDatabase,
  hasRequiredDbConfig,
  dbConfigError,
} = require('./server/config/db');
const apiRouter = require('./server/routes');
const { startScheduler } = require('./server/services/scheduler');

const app = express();
const PORT = process.env.PORT || 3000;
const distPath = path.join(__dirname, 'dist');
const indexPath = path.join(distPath, 'index.html');

// Force Trust Proxy for Hostinger/LiteSpeed compatibility
app.set('trust proxy', 1);

const corsOrigin = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim())
  : '*';

app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Request Logger Middleware
app.use((req, res, next) => {
  if (req.url !== '/health') {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  }
  next();
});

app.use('/api', apiRouter);

// Specific 404 handler for API routes to prevent falling through to the SPA catch-all
app.use('/api/*path', (req, res) => {
  console.warn(`[404] API Route Not Found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
    suggestion: 'Verify the endpoint path and method'
  });
});

let dbStatus = 'initializing';
let dbError = null;

app.get('/health', (_req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'smilecare-server',
    port: PORT,
    db: dbStatus,
    dbError: dbError ? dbError.message : null,
    env: process.env.NODE_ENV || 'production'
  });
});

if (fs.existsSync(indexPath)) {
  app.use(express.static(distPath));

  // Express v5: regex routes removed; named wildcard excludes /api paths
  app.get('/*path', (req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ success: false, message: 'API route not found' });
    }
    res.sendFile(indexPath);
  });
} else {
  app.get('/', (_req, res) => {
    res.status(200).json({
      success: true,
      message: 'Backend is running. Frontend build not found yet; run "npm run build" and restart.',
      expectedPath: indexPath,
    });
  });
}

app.use((err, _req, res, _next) => {
  console.error('server.error:', err);
  res.status(500).json({ success: false, message: 'Internal Server Error' });
});

// Structural Logic: Start listening IMMEDIATELY to satisfy Hostinger proxy
app.listen(PORT, () => {
  console.log(`server.status: active and listening on port ${PORT}`);
  console.log(`server.env: ${process.env.NODE_ENV || 'production'}`);
  
  // Background Initialization
  const initializeInBackground = async () => {
    if (!hasRequiredDbConfig) {
      console.error('db.warn:', dbConfigError.message);
      dbStatus = 'config_missing';
      dbError = dbConfigError;
    } else {
      try {
        console.log('db.status: connecting to MySQL in background...');
        await testDatabaseConnection();
        await initializeDatabase();
        dbStatus = 'connected';
        console.log('db.status: initialization complete.');
        
        // Start scheduler only after DB is ready
        startScheduler();
      } catch (error) {
        console.error('db.error: background startup failed:', error.message);
        dbStatus = 'failed';
        dbError = error;
      }
    }
  };

  initializeInBackground();
});

process.on('unhandledRejection', (reason) => {
  console.error('process.unhandledRejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('process.uncaughtException:', error);
});

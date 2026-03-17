require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { initDB } = require('./config/database');

const appointmentsRouter = require('./routes/appointments');
const contactRouter = require('./routes/contact');

const app = express();
const PORT = process.env.PORT || 3001;

// ===== SECURITY MIDDLEWARE =====
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// CORS
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map(o => o.trim())
  : ['http://localhost:8080', 'http://localhost:3000', 'http://frontend'];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
      callback(null, true);
    } else {
      callback(new Error(`CORS blocked: ${origin}`));
    }
  },
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// Rate limiting
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: { success: false, message: 'Trop de requêtes. Veuillez réessayer dans 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const formLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  message: { success: false, message: 'Trop de soumissions. Veuillez réessayer dans une heure.' },
});

app.use(globalLimiter);
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ===== LOGGING =====
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${new Date().toISOString()} ${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
  });
  next();
});

// ===== HEALTH CHECK =====
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Cabinet Dr Selma Bennis API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// ===== API ROUTES =====
app.use('/appointments', formLimiter, appointmentsRouter);
app.use('/contact', formLimiter, contactRouter);

// API info
app.get('/', (req, res) => {
  res.json({
    name: 'Cabinet Dr Selma Bennis – API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /health',
      appointments: {
        create: 'POST /appointments',
        list: 'GET /appointments',
        delete: 'DELETE /appointments/:id',
        updateStatus: 'PATCH /appointments/:id/status',
      },
      contact: {
        send: 'POST /contact',
        list: 'GET /contact',
        delete: 'DELETE /contact/:id',
      },
    },
  });
});

// ===== 404 =====
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint not found.' });
});

// ===== ERROR HANDLER =====
app.use((err, req, res, next) => {
  if (err.message && err.message.startsWith('CORS')) {
    return res.status(403).json({ success: false, message: 'CORS not allowed.' });
  }
  console.error('Server error:', err);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

// ===== START =====
const startServer = async () => {
  let retries = 5;
  while (retries > 0) {
    try {
      await initDB();
      break;
    } catch (err) {
      retries--;
      if (retries === 0) {
        console.error('❌ Could not connect to database. Starting without DB…');
      } else {
        console.log(`⏳ Retrying DB connection… (${retries} attempts left)`);
        await new Promise(r => setTimeout(r, 3000));
      }
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log('');
    console.log('🦷 Cabinet Dr Selma Bennis – API Server');
    console.log(`🚀 Running on http://0.0.0.0:${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log('');
  });
};

startServer();

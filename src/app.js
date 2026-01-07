const express = require('express');
const app = express();
const connectDb = require('./config/database');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const helmet = require('helmet');

if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}

const requiredEnvVars = ['DB_CONNECTION_SECRET', 'JWT_SECRET'];
const missingEnvVars = requiredEnvVars.filter((varName) => !process.env[varName]);

if (missingEnvVars.length > 0) {
  console.error('Missing required environment variables:', missingEnvVars.join(', '));
}

app.use(helmet());

const allowedOrigins = [
  'http://localhost:5173',
  'https://assessment-auth-frontend.vercel.app',
  process.env.FRONTEND_URL
].filter(Boolean);

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log('CORS blocked origin:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true, 
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Set-Cookie'],
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

const authRouter = require('./routes/authRouter');
const profileRouter = require('./routes/profile');

app.use('/', authRouter);
app.use('/', profileRouter);

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'AssessmentAuth API',
    version: '1.0.0',
    status: 'Running',
  });
});


app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development',
  });
});


app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.originalUrl} not found`,
  });
});

app.use((err, req, res, next) => {
  console.error('Global error:', err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error',
  });
});

module.exports = app;


if (process.env.VERCEL !== '1') {
  connectDb()
    .then(() => {
      const PORT = process.env.PORT || 7777;
      app.listen(PORT, () => {
        console.log('Server is running successfully!');
        console.log(`Port: ${PORT}`);
        console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log('Database: Connected');
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err.message);
      process.exit(1);
    });
} else {
  connectDb().catch((err) => {
    console.error('Failed to connect to database:', err.message);
  });
}

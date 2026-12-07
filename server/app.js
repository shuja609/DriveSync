require('dotenv').config();
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

const keys = require('./src/config/keys');
const routes = require('./src/routes');
const { sanitizeRequest } = require('./src/middleware/sanitize');

// This module only builds the Express app. Configuration checks, the database
// connection and the HTTP listener live in bin/www, so tests can import the
// app without side effects.
const app = express();

const isTest = keys.app.env === 'test';

/**
 * Application Settings
 */
app.set('env', keys.app.env);
app.set('trust proxy', 1); // Trust first proxy (Railway / Render / etc.)
app.disable('x-powered-by');

/**
 * Security Middleware
 */
app.use(helmet());
app.use(cors({
    origin: keys.app.frontendUrl.split(',').map(origin => origin.trim()),
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));

/**
 * General Middleware
 */
app.use(compression());
if (!isTest) app.use(logger(keys.app.env === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(cookieParser());
app.use(sanitizeRequest);
app.use(express.static(path.join(__dirname, 'public')));

/**
 * Rate limiting
 */
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 50,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: () => isTest,
    message: { success: false, message: 'Too many attempts. Please try again later.' }
});
const aiLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: () => isTest,
    message: { success: false, message: 'Too many chat requests. Please slow down.' }
});
app.use('/api/auth', authLimiter);
app.use('/api/gemini', aiLimiter);

/**
 * Routes
 */
app.get('/api/health', (req, res) => {
    res.json({ success: true, status: 'ok', uptime: process.uptime() });
});
app.use('/api', routes);

/**
 * Error Handling (JSON only: this is an API server)
 */
app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Not found' });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    let status = err.status || err.statusCode || 500;
    let message = err.expose ? err.message : 'Internal server error';

    if (err.type === 'entity.parse.failed') {
        status = 400;
        message = 'Malformed JSON body';
    } else if (err.type === 'entity.too.large') {
        status = 413;
        message = 'Request body too large';
    } else if (err.name === 'MulterError') {
        status = 400;
        message = err.message;
    } else if (err.name === 'CastError') {
        status = 400;
        message = 'Invalid identifier';
    }

    if (status >= 500) {
        console.error(err);
    }

    res.status(status).json({
        success: false,
        message,
        ...(keys.app.env === 'development' && status >= 500 ? { stack: err.stack } : {})
    });
});

module.exports = app;

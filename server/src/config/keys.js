/**
 * Central configuration, read from environment variables.
 * See server/.env.example for every supported variable.
 */

const keys = {
    app: {
        name: process.env.APP_NAME || 'DriveSync',
        env: process.env.NODE_ENV || 'development',
        port: process.env.PORT || 5000,
        apiUrl: process.env.API_URL || 'http://localhost:5000/api',
        // Comma-separated list is allowed for CORS (e.g. preview + prod).
        frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000'
    },

    jwt: {
        secret: process.env.JWT_SECRET,
        expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    },

    gemini: {
        apiKey: process.env.GEMINI_API_KEY,
        model: process.env.GEMINI_MODEL || 'gemini-2.5-flash'
    },

    database: {
        url: process.env.MONGODB_URI || 'mongodb://localhost:27017/DriveSync'
    },

    google: {
        clientId: process.env.GOOGLE_CLIENT_ID
    },

    email: {
        service: process.env.EMAIL_SERVICE || 'gmail',
        user: process.env.EMAIL_USER,
        password: process.env.EMAIL_PASSWORD,
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER
    },

    // Variables the server cannot run without.
    validate() {
        const required = ['JWT_SECRET', 'MONGODB_URI'];
        const missing = required.filter(key => !process.env[key]);
        if (missing.length > 0) {
            throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
        }
        if (process.env.NODE_ENV === 'production' && process.env.JWT_SECRET.length < 32) {
            throw new Error('JWT_SECRET must be at least 32 characters in production');
        }
    },

    // Features that degrade gracefully when not configured.
    warnOptional() {
        const optional = {
            EMAIL_USER: 'emails are logged instead of sent',
            EMAIL_PASSWORD: 'emails are logged instead of sent',
            GEMINI_API_KEY: 'the AI chat assistant is disabled',
            GOOGLE_CLIENT_ID: 'Google sign-in is disabled'
        };
        for (const [name, effect] of Object.entries(optional)) {
            if (!process.env[name]) {
                console.warn(`[config] ${name} not set: ${effect}`);
            }
        }
    }
};

module.exports = Object.freeze(keys);

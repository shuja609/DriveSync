// Runs before each test file (see "jest.setupFiles" in package.json).
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-for-jest-only-0123456789abcdef';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:1/never-used';
process.env.PAYMENT_SIMULATED_FAILURE_RATE = '0';
delete process.env.EMAIL_USER;
delete process.env.EMAIL_PASSWORD;
delete process.env.GEMINI_API_KEY;
delete process.env.GOOGLE_CLIENT_ID;

// No database is used in tests: every model call is stubbed. Disabling
// buffering makes any un-stubbed query fail immediately instead of hanging.
require('mongoose').set('bufferCommands', false);

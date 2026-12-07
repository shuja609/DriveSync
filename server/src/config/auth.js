const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Read lazily so the secret is taken from the environment at call time
// (after dotenv has loaded, and so tests can configure it).
const getSecret = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET is not configured');
    }
    return secret;
};

const getExpiry = () => process.env.JWT_EXPIRES_IN || '24h';

// Password hashing
const hashPassword = async (password) => {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
};

// Password comparison
const comparePassword = async (password, hashedPassword) => {
    return await bcrypt.compare(password, hashedPassword);
};

// Generate JWT token. Only the user id is embedded: role and status are
// loaded from the database on every request by the auth middleware.
const generateToken = (userId) => {
    return jwt.sign({ id: userId.toString() }, getSecret(), {
        algorithm: 'HS256',
        expiresIn: getExpiry()
    });
};

// Verify JWT token
const verifyToken = (token) => {
    try {
        return jwt.verify(token, getSecret(), { algorithms: ['HS256'] });
    } catch (error) {
        return null;
    }
};

module.exports = {
    hashPassword,
    comparePassword,
    generateToken,
    verifyToken
};

const { verifyToken } = require('../config/auth');
const User = require('../models/User');

const extractBearer = (req) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
    return authHeader.slice(7).trim() || null;
};

// Resolve the token's user from the database. The JWT only carries the user
// id; role and account status are always read fresh so that role changes and
// deactivations take effect immediately.
const loadUser = async (token) => {
    const decoded = verifyToken(token);
    if (!decoded || !decoded.id) return null;

    const user = await User.findById(decoded.id).select('_id role isActive email name').lean();
    if (!user || user.isActive === false) return null;

    return {
        id: user._id.toString(),
        _id: user._id,
        role: user.role,
        isAdmin: user.role === 'admin',
        email: user.email,
        name: user.name
    };
};

// Middleware to protect routes requiring authentication
const protect = async (req, res, next) => {
    try {
        const token = extractBearer(req);
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Authorization required. Please login.'
            });
        }

        const user = await loadUser(token);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid or expired token. Please login again.'
            });
        }

        req.user = user;
        next();
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Server error during authentication'
        });
    }
};

// Allow only users whose role is in `roles`. Admins are always allowed.
const requireRole = (...roles) => (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: 'Authorization required. Please login.'
        });
    }
    if (req.user.role === 'admin' || roles.includes(req.user.role)) {
        return next();
    }
    return res.status(403).json({
        success: false,
        message: `Access denied. ${roles.join(' or ')} privileges required.`
    });
};

const adminOnly = requireRole('admin');
const salesOnly = requireRole('sales');

// Optional authentication middleware
const optional = async (req, res, next) => {
    try {
        const token = extractBearer(req);
        req.user = token ? await loadUser(token) : null;
    } catch (error) {
        req.user = null;
    }
    next();
};

module.exports = {
    protect,
    adminOnly,
    salesOnly,
    requireRole,
    optional
};

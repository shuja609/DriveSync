const User = require('../models/User');
const mailService = require('../services/mailService');
const { isValidEmail } = require('../utils/validators');
const { generateToken } = require('../config/auth');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');

let googleClient;
const getGoogleClient = () => {
    if (!googleClient) googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    return googleClient;
};

// Mirrors the client-side rules in Register.jsx.
const passwordProblem = (password) => {
    if (typeof password !== 'string' || password.length < 8) return 'Password must be at least 8 characters long';
    if (!/[A-Z]/.test(password)) return 'Password must contain an uppercase letter';
    if (!/[a-z]/.test(password)) return 'Password must contain a lowercase letter';
    if (!/\d/.test(password)) return 'Password must contain a number';
    if (!/[^A-Za-z0-9]/.test(password)) return 'Password must contain a special character';
    return null;
};

const asString = (value) => (typeof value === 'string' ? value.trim() : '');

const authController = {
    // Register user
    async register(req, res) {
        try {
            const { name, password } = req.body;
            const email = asString(req.body.email).toLowerCase();
            const first = asString(name && name.first);
            const last = asString(name && name.last);

            if (!first || !last) {
                return res.status(400).json({ success: false, message: 'First and last name are required' });
            }
            if (!isValidEmail(email)) {
                return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
            }
            const pwError = passwordProblem(password);
            if (pwError) {
                return res.status(400).json({ success: false, message: pwError });
            }

            // Check if user already exists
            const existingUser = await User.findOne({ email });
            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    message: 'Email is already registered'
                });
            }

            // Create new user
            const user = new User({
                name: { first, last },
                email,
                password
            });

            // Generate email verification token
            const verificationToken = user.createEmailVerificationToken();

            // Save user
            await user.save();

            // Send verification email (failure is logged inside mailService and
            // must not fail the registration: the user can request a new link).
            await mailService.sendVerificationEmail(email, verificationToken);

            // No session token is issued until the email is verified; login
            // enforces the same rule.
            res.status(201).json({
                success: true,
                message: 'Registration successful. Please verify your email.',
                user: {
                    id: user._id,
                    name: `${user.name.first} ${user.name.last}`,
                    email: user.email,
                    
                    role: user.role
                }
            });
        } catch (error) {
            console.error('Registration error:', error);
            if (error.name === 'ValidationError') {
                return res.status(400).json({ success: false, message: error.message });
            }
            res.status(500).json({
                success: false,
                message: 'Error during registration'
            });
        }
    },

    // Login user
    async login(req, res) {
        try {
            const email = asString(req.body.email).toLowerCase();
            const { password } = req.body;

            if (!email || typeof password !== 'string' || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Email and password are required'
                });
            }

            // Find user and include password field
            const user = await User.findOne({ email }).select('+password');
            
            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid email or password'
                });
            }

            // Check password
            const isMatch = await user.comparePassword(password);
            if (!isMatch) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid email or password'
                });
            }

            if (user.isActive === false) {
                return res.status(403).json({
                    success: false,
                    message: 'This account has been deactivated. Please contact support.'
                });
            }

            // Check if email is verified
            if (!user.isVerified) {
                return res.status(401).json({
                    success: false,
                    message: 'Please verify your email before logging in'
                });
            }

            // Update last login
            user.lastLogin = new Date();
            await user.save();

            // Generate JWT token
            const token = generateToken(user._id);

            res.json({
                success: true,
                token,
                user: {
                    id: user._id,
                    name: `${user.name.first} ${user.name.last}`,
                    email: user.email,
                    phoneNumber: user.phoneNumber,
                    profilePicture: user.profilePicture,
                    gender: user.gender,
                    dob: user.dob,
                    address: user.address,
                    bio: user.bio,
                    preferences: user.preferences,
                    role: user.role,
                    isVerified: user.isVerified,
                    isProfileComplete: user.isProfileComplete,
                    lastLogin: user.lastLogin
                }
            });
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({
                success: false,
                message: 'Error during login'
            });
        }
    },

    // Verify email
    async verifyEmail(req, res) {
        try {
            const { token } = req.params;

            const hashedToken = crypto
                .createHash('sha256')
                .update(token)
                .digest('hex');

            const user = await User.findOne({
                emailVerificationToken: hashedToken,
                emailVerificationExpires: { $gt: Date.now() }
            });

            if (!user) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid or expired verification token'
                });
            }

            // Check if already verified
            if (user.isVerified) {
                return res.json({
                    success: true,
                    message: 'Email already verified',
                    token: generateToken(user._id),
                    user: {
                        id: user._id,
                        name: `${user.name.first} ${user.name.last}`,
                        email: user.email,
                        role: user.role,
                        isVerified: true
                    }
                });
            }

            // Update user verification status
            user.isVerified = true;
            user.emailVerificationToken = undefined;
            user.emailVerificationExpires = undefined;
            await user.save();

            // Send welcome email
            await mailService.sendWelcomeEmail(user.email, user.fullName);

            // Generate new token
            const newToken = generateToken(user._id);

            res.json({
                success: true,
                message: 'Email verified successfully',
                token: newToken,
                user: {
                    id: user._id,
                    name: `${user.name.first} ${user.name.last}`,
                    email: user.email,
                    role: user.role,
                    isVerified: true
                }
            });
        } catch (error) {
            console.error('Verification error:', error);
            res.status(500).json({
                success: false,
                message: 'Error during email verification'
            });
        }
    },

    // Forgot password
    async forgotPassword(req, res) {
        try {
            const email = asString(req.body.email).toLowerCase();
            const user = email ? await User.findOne({ email }) : null;

            // Respond identically whether or not the account exists, so this
            // endpoint cannot be used to discover registered emails.
            if (user) {
                const resetToken = user.createPasswordResetToken();
                await user.save({ validateBeforeSave: false });
                await mailService.sendPasswordResetEmail(email, resetToken);
            }

            res.json({
                success: true,
                message: 'If an account exists for that email, a password reset link has been sent'
            });
        } catch (error) {
            console.error('Forgot password error:', error);
            res.status(500).json({
                success: false,
                message: 'Error sending password reset email'
            });
        }
    },

    // Reset password
    async resetPassword(req, res) {
        try {
            const { token } = req.params;
            const { password } = req.body;

            const pwError = passwordProblem(password);
            if (pwError) {
                return res.status(400).json({ success: false, message: pwError });
            }

            const user = await User.findOne({
                passwordResetToken: crypto
                    .createHash('sha256')
                    .update(token)
                    .digest('hex'),
                passwordResetExpires: { $gt: Date.now() }
            });

            if (!user) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid or expired reset token'
                });
            }

            // Update password
            user.password = password;
            user.passwordResetToken = undefined;
            user.passwordResetExpires = undefined;
            await user.save();

            res.json({
                success: true,
                message: 'Password reset successful'
            });
        } catch (error) {
            console.error('Reset password error:', error);
            res.status(500).json({
                success: false,
                message: 'Error resetting password'
            });
        }
    },

    // Google login
    async loginWithGoogle(req, res) {
        const { idToken } = req.body;
        try {
            if (!process.env.GOOGLE_CLIENT_ID) {
                return res.status(503).json({ success: false, message: 'Google login is not configured' });
            }
            if (typeof idToken !== 'string' || !idToken) {
                return res.status(400).json({ success: false, message: 'Missing Google credential' });
            }
            const ticket = await getGoogleClient().verifyIdToken({
                idToken,
                audience: process.env.GOOGLE_CLIENT_ID, // Specify the CLIENT_ID of the app that accesses the backend
            });
            const payload = ticket.getPayload();
            if (!payload || !payload.email || payload.email_verified === false) {
                return res.status(401).json({ success: false, message: 'Google account email is not verified' });
            }
            const email = payload.email.toLowerCase();

            // Check if user exists in your database, create if not
            let user = await User.findOne({ email });
            if (!user) {
                user = new User({
                    name: {
                        first: (payload.given_name || 'Google').padEnd(2, '_'),
                        last: (payload.family_name || 'User').padEnd(2, '_')
                    },
                    email,
                    // Unusable random password: Google users sign in through
                    // Google, or set a password via "forgot password".
                    password: crypto.randomBytes(32).toString('hex'),
                    isVerified: true,
                    socialLogin: { google: { id: payload.sub, email } }
                });
                await user.save();
            }

            if (user.isActive === false) {
                return res.status(403).json({
                    success: false,
                    message: 'This account has been deactivated. Please contact support.'
                });
            }

            // Generate JWT token
            const token = generateToken(user._id);
            res.json({
                success: true,
                token,
                user: {
                    id: user._id,
                    name: user.fullName,
                    email: user.email,
                    role: user.role,
                    isVerified: user.isVerified
                }
            });
        } catch (error) {
            console.error('Google login error:', error);
            res.status(400).json({ success: false, message: 'Google login failed' });
        }
    }
};

module.exports = authController; 
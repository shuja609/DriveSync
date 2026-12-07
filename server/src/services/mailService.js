const keys = require('../config/keys');
const { sendMail, isConfigured } = require('../utils/mailer');

// Without SMTP credentials, emails are not delivered. In development, print
// action links so verification and password reset still work locally.
const logDevLink = (label, url) => {
    if (!isConfigured() && (process.env.NODE_ENV || 'development') === 'development') {
        console.log(`[mail:dev] ${label}: ${url}`);
    }
};

class MailService {
    // Send verification email
    async sendVerificationEmail(userEmail, verificationToken) {
        // Use the raw token in the URL
        const verificationUrl = `${keys.app.frontendUrl}/verify-email?token=${verificationToken}`;
        
        logDevLink('Email verification link', verificationUrl);

        const mailOptions = {
            to: userEmail,
            subject: 'Verify Your Email Address',
            html: `
                <h1>Email Verification</h1>
                <p>Please click the link below to verify your email address:</p>
                <a href="${verificationUrl}" style="
                    padding: 10px 20px;
                    background-color: #4CAF50;
                    color: white;
                    text-decoration: none;
                    border-radius: 5px;
                    display: inline-block;
                    margin: 20px 0;">
                    Verify Email
                </a>
                <p>If you didn't create an account, please ignore this email.</p>
                <p>This link will expire in 24 hours.</p>
            `
        };

        try {
            await sendMail(mailOptions);
            return true;
        } catch (error) {
            console.error('Email sending failed:', error);
            return false;
        }
    }

    // Send password reset email
    async sendPasswordResetEmail(userEmail, resetToken) {
        const resetUrl = `${keys.app.frontendUrl}/reset-password?token=${resetToken}`;
        
        logDevLink('Password reset link', resetUrl);

        const mailOptions = {
            to: userEmail,
            subject: 'Password Reset Request',
            html: `
                <h1>Password Reset</h1>
                <p>You requested a password reset. Click the link below to reset your password:</p>
                <a href="${resetUrl}" style="
                    padding: 10px 20px;
                    background-color: #4CAF50;
                    color: white;
                    text-decoration: none;
                    border-radius: 5px;
                    display: inline-block;
                    margin: 20px 0;">
                    Reset Password
                </a>
                <p>If you didn't request this, please ignore this email.</p>
                <p>This link will expire in 1 hour.</p>
            `
        };

        try {
            await sendMail(mailOptions);
            return true;
        } catch (error) {
            console.error('Email sending failed:', error);
            return false;
        }
    }

    // Send welcome email
    async sendWelcomeEmail(userEmail, userName) {
        const mailOptions = {
            to: userEmail,
            subject: 'Welcome to Our Platform!',
            html: `
                <h1>Welcome ${userName}!</h1>
                <p>Thank you for joining our platform. We're excited to have you on board!</p>
                <p>If you have any questions, feel free to reply to this email.</p>
                <p>Best regards,<br>Your Team</p>
            `
        };

        try {
            await sendMail(mailOptions);
            return true;
        } catch (error) {
            console.error('Email sending failed:', error);
            return false;
        }
    }
}

module.exports = new MailService(); 
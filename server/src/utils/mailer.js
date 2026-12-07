const nodemailer = require('nodemailer');

// Single shared mail transport for the whole server.
//
// When EMAIL_USER / EMAIL_PASSWORD are configured, mail is sent through the
// configured service (default: gmail). Otherwise a JSON transport is used:
// messages are not delivered, but their subject and recipient are logged so
// local development and tests work without SMTP credentials.
let transporter;

const isConfigured = () => Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASSWORD);

const getTransporter = () => {
    if (transporter) return transporter;

    if (isConfigured()) {
        transporter = nodemailer.createTransport({
            service: process.env.EMAIL_SERVICE || 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASSWORD
            }
        });
    } else {
        transporter = nodemailer.createTransport({ jsonTransport: true });
    }
    return transporter;
};

const defaultFrom = () => process.env.EMAIL_FROM || process.env.EMAIL_USER || 'no-reply@drivesync.local';

const sendMail = async (options) => {
    const message = { from: defaultFrom(), ...options };
    const info = await getTransporter().sendMail(message);
    if (!isConfigured() && process.env.NODE_ENV !== 'test') {
        console.log(`[mail:dev] not delivered (SMTP not configured) -> to=${message.to} subject="${message.subject}"`);
    }
    return info;
};

// For tests.
const _reset = () => { transporter = undefined; };

module.exports = { sendMail, isConfigured, _reset };

// Strip MongoDB operator keys ("$gt", "$where", ...) and dotted keys from
// request input, so values such as ?status[$ne]=x or {"email": {"$gt": ""}}
// can never be interpreted as query operators.
const isPlainObject = (value) =>
    value !== null && typeof value === 'object' && !Buffer.isBuffer(value) && !(value instanceof Date);

const clean = (value, depth = 0) => {
    if (depth > 20) return undefined;
    if (Array.isArray(value)) {
        return value.map((item) => clean(item, depth + 1));
    }
    if (isPlainObject(value)) {
        for (const key of Object.keys(value)) {
            if (key.startsWith('$') || key.includes('.') || key === '__proto__' || key === 'constructor' || key === 'prototype') {
                delete value[key];
            } else {
                value[key] = clean(value[key], depth + 1);
            }
        }
    }
    return value;
};

const sanitizeRequest = (req, res, next) => {
    if (req.body) clean(req.body);
    if (req.query) clean(req.query);
    if (req.params) clean(req.params);
    next();
};

module.exports = { sanitizeRequest, clean };

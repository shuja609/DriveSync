// Helpers for safely turning request input into MongoDB queries.

// Escape a user-supplied string for literal use inside a RegExp.
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Case-insensitive "contains" matcher for search boxes. Input is truncated to
// keep the pattern cheap.
const searchRegex = (value) => new RegExp(escapeRegex(String(value).slice(0, 100)), 'i');

// Parse page/limit query params into safe integers.
const pagination = (query, { defaultLimit = 10, maxLimit = 100 } = {}) => {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(maxLimit, Math.max(1, parseInt(query.limit, 10) || defaultLimit));
    return { page, limit, skip: (page - 1) * limit };
};

// Coerce a query param to a plain string (or undefined). Prevents objects such
// as ?status[$ne]=x from being used as query operators.
const str = (value) => (typeof value === 'string' && value !== '' ? value : undefined);

module.exports = { escapeRegex, searchRegex, pagination, str };

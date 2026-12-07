// Copy only the listed keys from `source` (ignoring undefined values).
// Used to stop clients from mass-assigning server-controlled fields.
const pick = (source, keys) => {
    const out = {};
    if (!source || typeof source !== 'object') return out;
    for (const key of keys) {
        if (Object.prototype.hasOwnProperty.call(source, key) && source[key] !== undefined) {
            out[key] = source[key];
        }
    }
    return out;
};

module.exports = pick;

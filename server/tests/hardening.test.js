const request = require('supertest');
const app = require('../app');
const Vehicle = require('../src/models/Vehicle');
const { clean } = require('../src/middleware/sanitize');
const { escapeRegex, searchRegex, pagination, str } = require('../src/utils/query');
const pick = require('../src/utils/pick');

describe('request sanitising', () => {
    test('strips Mongo operators and dotted keys at any depth', () => {
        const input = { email: { $gt: '' }, nested: { ok: 1, 'a.b': 2, deep: [{ $where: 'x', keep: true }] } };
        expect(clean(input)).toEqual({ email: {}, nested: { ok: 1, deep: [{ keep: true }] } });
    });

    test('operator query strings never reach the database', async () => {
        const chain = {
            sort: () => chain, skip: () => chain, limit: () => chain, populate: () => chain,
            then: (res, rej) => Promise.resolve([]).then(res, rej)
        };
        const find = jest.spyOn(Vehicle, 'find').mockReturnValue(chain);
        jest.spyOn(Vehicle, 'countDocuments').mockResolvedValue(0);

        const res = await request(app).get('/api/vehicles?brand[$ne]=x&search=' + encodeURIComponent('(a+)+$') + '&limit=100000');

        expect(res.status).toBe(200);
        const [query] = find.mock.calls[0];
        expect(query.brand).toBeUndefined();
        // Regex input is escaped, so "(a+)+$" is matched literally
        expect(query.$or[0].title.source).toBe(escapeRegex('(a+)+$'));
        expect(res.body.pagination.limit).toBe(100);
    });
});

describe('query helpers', () => {
    test('escapeRegex', () => {
        expect(new RegExp(escapeRegex('a.b*c')).test('a.b*c')).toBe(true);
        expect(new RegExp(escapeRegex('a.b*c')).test('axbbbc')).toBe(false);
    });

    test('searchRegex truncates long input', () => {
        expect(searchRegex('x'.repeat(500)).source.length).toBe(100);
    });

    test('pagination clamps bad values', () => {
        expect(pagination({ page: '-3', limit: 'abc' })).toEqual({ page: 1, limit: 10, skip: 0 });
        expect(pagination({ page: '3', limit: '9999' })).toEqual({ page: 3, limit: 100, skip: 200 });
    });

    test('str only accepts non-empty strings', () => {
        expect(str('a')).toBe('a');
        expect(str(['a'])).toBeUndefined();
        expect(str({ $ne: 1 })).toBeUndefined();
        expect(str('')).toBeUndefined();
    });

    test('pick copies only allow-listed keys', () => {
        expect(pick({ a: 1, b: 2, role: 'admin' }, ['a', 'b', 'c'])).toEqual({ a: 1, b: 2 });
        expect(pick(null, ['a'])).toEqual({});
    });
});

describe('API error handling', () => {
    test('unknown routes return JSON 404', async () => {
        const res = await request(app).get('/api/does-not-exist');
        expect(res.status).toBe(404);
        expect(res.headers['content-type']).toMatch(/json/);
    });

    test('malformed JSON returns 400 instead of a stack trace', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .set('Content-Type', 'application/json')
            .send('{"email": ');
        expect(res.status).toBe(400);
        expect(res.body).toEqual({ success: false, message: 'Malformed JSON body' });
    });

    test('health endpoint', async () => {
        const res = await request(app).get('/api/health');
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('ok');
    });
});

describe('AI assistant without an API key', () => {
    test('responds 503 instead of crashing', async () => {
        const { stubAuthUsers, makeUser, bearer } = require('./helpers');
        const user = makeUser();
        stubAuthUsers(user);
        const res = await request(app)
            .post('/api/gemini/query')
            .set('Authorization', bearer(user))
            .send({ query: 'What SUVs do you have?' });
        expect(res.status).toBe(503);
    });
});

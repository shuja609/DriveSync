const request = require('supertest');
const app = require('../app');
const User = require('../src/models/User');

describe('POST /api/auth/register', () => {
    const valid = {
        name: { first: 'Ada', last: 'Lovelace' },
        email: 'Ada@Example.com',
        password: 'Str0ng!Pass'
    };

    test('rejects weak passwords', async () => {
        const res = await request(app).post('/api/auth/register').send({ ...valid, password: 'password' });
        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
    });

    test('rejects missing names without crashing', async () => {
        const res = await request(app).post('/api/auth/register').send({ email: valid.email, password: valid.password });
        expect(res.status).toBe(400);
    });

    test('rejects an invalid email', async () => {
        const res = await request(app).post('/api/auth/register').send({ ...valid, email: 'nope' });
        expect(res.status).toBe(400);
    });

    test('creates an unverified user, normalises the email, and issues no token', async () => {
        jest.spyOn(User, 'findOne').mockResolvedValue(null);
        const saveSpy = jest.spyOn(User.prototype, 'save').mockImplementation(async function () { return this; });

        const res = await request(app).post('/api/auth/register').send(valid);

        expect(res.status).toBe(201);
        expect(res.body.token).toBeUndefined();
        expect(res.body.user.email).toBe('ada@example.com');
        expect(res.body.user.role).toBe('user');
        expect(saveSpy).toHaveBeenCalledTimes(1);
    });

    test('ignores a client-supplied role', async () => {
        jest.spyOn(User, 'findOne').mockResolvedValue(null);
        jest.spyOn(User.prototype, 'save').mockImplementation(async function () { return this; });

        const res = await request(app).post('/api/auth/register').send({ ...valid, role: 'admin' });
        expect(res.status).toBe(201);
        expect(res.body.user.role).toBe('user');
    });
});

describe('POST /api/auth/login', () => {
    const stubLoginUser = (fields) => {
        const user = {
            _id: '507f1f77bcf86cd799439011',
            name: { first: 'A', last: 'B' },
            email: 'a@example.com',
            role: 'user',
            isVerified: true,
            isActive: true,
            comparePassword: async (pw) => pw === 'Right!Pass1',
            save: jest.fn().mockResolvedValue(),
            ...fields
        };
        jest.spyOn(User, 'findOne').mockReturnValue({ select: async () => user });
        return user;
    };

    test('rejects a non-string password payload', async () => {
        const res = await request(app).post('/api/auth/login').send({ email: 'a@example.com', password: { $gt: '' } });
        expect(res.status).toBe(400);
    });

    test('rejects a wrong password', async () => {
        stubLoginUser();
        const res = await request(app).post('/api/auth/login').send({ email: 'a@example.com', password: 'Wrong!Pass1' });
        expect(res.status).toBe(401);
    });

    test('blocks deactivated accounts', async () => {
        stubLoginUser({ isActive: false });
        const res = await request(app).post('/api/auth/login').send({ email: 'a@example.com', password: 'Right!Pass1' });
        expect(res.status).toBe(403);
    });

    test('returns a token for valid credentials', async () => {
        stubLoginUser();
        const res = await request(app).post('/api/auth/login').send({ email: 'A@example.com', password: 'Right!Pass1' });
        expect(res.status).toBe(200);
        expect(typeof res.body.token).toBe('string');
    });
});

describe('POST /api/auth/forgot-password', () => {
    test('gives the same answer whether or not the account exists', async () => {
        jest.spyOn(User, 'findOne').mockResolvedValue(null);
        const unknown = await request(app).post('/api/auth/forgot-password').send({ email: 'nobody@example.com' });

        const user = {
            createPasswordResetToken: () => 'raw-token',
            save: jest.fn().mockResolvedValue()
        };
        User.findOne.mockResolvedValue(user);
        const known = await request(app).post('/api/auth/forgot-password').send({ email: 'someone@example.com' });

        expect(unknown.status).toBe(200);
        expect(known.status).toBe(200);
        expect(known.body).toEqual(unknown.body);
        expect(user.save).toHaveBeenCalled();
    });
});

describe('POST /api/auth/login/google', () => {
    test('reports 503 when Google sign-in is not configured', async () => {
        const res = await request(app).post('/api/auth/login/google').send({ idToken: 'x' });
        expect(res.status).toBe(503);
    });
});

describe('User model', () => {
    test('hashes the password exactly once on save (admin-created users can log in)', async () => {
        const bcrypt = require('bcryptjs');
        const user = new User({ name: { first: 'Ad', last: 'Min' }, email: 'admin@example.com', password: 'Str0ng!Pass' });
        // Run only the pre-save hooks, without touching the database
        await new Promise((resolve, reject) =>
            User.schema.s.hooks.execPre('save', user, [], (err) => (err ? reject(err) : resolve())));
        expect(await bcrypt.compare('Str0ng!Pass', user.password)).toBe(true);
    });
});

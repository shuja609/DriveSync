const request = require('supertest');
const app = require('../app');
const User = require('../src/models/User');
const { stubAuthUsers, makeUser, bearer, id } = require('./helpers');

describe('authentication middleware', () => {
    test('rejects requests without a token', async () => {
        const res = await request(app).get('/api/admin/users');
        expect(res.status).toBe(401);
    });

    test('rejects a forged / invalid token', async () => {
        const res = await request(app)
            .get('/api/admin/users')
            .set('Authorization', 'Bearer not-a-real-token');
        expect(res.status).toBe(401);
    });

    test('rejects a valid token whose user no longer exists', async () => {
        stubAuthUsers(); // nobody
        const ghost = makeUser();
        const res = await request(app)
            .get('/api/orders/my-orders')
            .set('Authorization', bearer(ghost));
        expect(res.status).toBe(401);
    });

    test('rejects a deactivated user even with a valid token', async () => {
        const user = makeUser({ isActive: false });
        stubAuthUsers(user);
        const res = await request(app)
            .get('/api/orders/my-orders')
            .set('Authorization', bearer(user));
        expect(res.status).toBe(401);
    });
});

describe('role checks (regression: adminOnly/salesOnly used to allow everyone)', () => {
    const customer = makeUser({ role: 'user' });
    const sales = makeUser({ role: 'sales' });
    const admin = makeUser({ role: 'admin' });

    beforeEach(() => {
        stubAuthUsers(customer, sales, admin);
    });

    test('a customer cannot promote themselves to admin', async () => {
        const updateSpy = jest.spyOn(User, 'findByIdAndUpdate');
        const res = await request(app)
            .put(`/api/admin/users/${customer._id}/role`)
            .set('Authorization', bearer(customer))
            .send({ role: 'admin' });

        expect(res.status).toBe(403);
        expect(updateSpy).not.toHaveBeenCalled();
    });

    test('a sales user cannot reach admin routes', async () => {
        const res = await request(app)
            .get('/api/admin/users')
            .set('Authorization', bearer(sales));
        expect(res.status).toBe(403);
    });

    test('a customer cannot reach sales routes', async () => {
        const res = await request(app)
            .get('/api/sellerOrders')
            .set('Authorization', bearer(customer));
        expect(res.status).toBe(403);
    });

    test('a customer cannot delete vehicles', async () => {
        const res = await request(app)
            .delete(`/api/vehicles/${id()}`)
            .set('Authorization', bearer(customer));
        expect(res.status).toBe(403);
    });

    test('an admin can list users', async () => {
        jest.spyOn(User, 'find').mockReturnValue({
            select: () => ({ sort: async () => [] })
        });
        const res = await request(app)
            .get('/api/admin/users')
            .set('Authorization', bearer(admin));
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ success: true, users: [] });
    });

    test('an admin cannot remove their own admin role', async () => {
        const updateSpy = jest.spyOn(User, 'findByIdAndUpdate');
        const res = await request(app)
            .put(`/api/admin/users/${admin._id}/role`)
            .set('Authorization', bearer(admin))
            .send({ role: 'user' });
        expect(res.status).toBe(400);
        expect(updateSpy).not.toHaveBeenCalled();
    });

    test('sales users can reach sales routes; admins can too', async () => {
        const Order = require('../src/models/Order');
        const chain = { populate: () => chain, sort: async () => [] };
        jest.spyOn(Order, 'find').mockReturnValue(chain);

        for (const actor of [sales, admin]) {
            const res = await request(app)
                .get('/api/sellerOrders')
                .set('Authorization', bearer(actor));
            expect(res.status).toBe(200);
        }
    });
});

describe('mass assignment', () => {
    const sales = makeUser({ role: 'sales' });
    const admin = makeUser({ role: 'admin' });

    beforeEach(() => stubAuthUsers(sales, admin));

    test('sales cannot change a customer role through the customer update endpoint', async () => {
        const customerId = id();
        jest.spyOn(User, 'findOne').mockResolvedValue(null);
        const updateSpy = jest.spyOn(User, 'findOneAndUpdate').mockReturnValue({
            select: async () => ({ _id: customerId, role: 'user' })
        });

        const res = await request(app)
            .put(`/api/customers/${customerId}`)
            .set('Authorization', bearer(sales))
            .send({ role: 'admin', isVerified: true, password: 'x', phoneNumber: '+15550001111' });

        expect(res.status).toBe(200);
        const [, update] = updateSpy.mock.calls[0];
        expect(update.$set).toEqual({ phoneNumber: '+15550001111' });
    });

    test('admin profile update ignores role/password/isActive fields', async () => {
        const target = id();
        const updateSpy = jest.spyOn(User, 'findByIdAndUpdate').mockReturnValue({
            select: async () => ({
                _id: target, name: { first: 'A', last: 'B' }, email: 'a@b.co', role: 'user', isActive: true
            })
        });

        const res = await request(app)
            .put(`/api/admin/users/${target}`)
            .set('Authorization', bearer(admin))
            .send({ name: { first: 'New', last: 'Name' }, role: 'admin', password: 'p', isActive: false });

        expect(res.status).toBe(200);
        const [, update] = updateSpy.mock.calls[0];
        expect(update.$set).toEqual({ 'name.first': 'New', 'name.last': 'Name' });
    });
});

const request = require('supertest');
const app = require('../app');
const Order = require('../src/models/Order');
const Transaction = require('../src/models/Transaction');
const Vehicle = require('../src/models/Vehicle');
const Booking = require('../src/models/Booking');
const { stubAuthUsers, makeUser, bearer, id } = require('./helpers');

const owner = makeUser();
const stranger = makeUser();
const admin = makeUser({ role: 'admin' });

beforeEach(() => stubAuthUsers(owner, stranger, admin));

const makeOrder = (fields = {}) => ({
    _id: id(),
    orderNumber: 'ORD-1',
    userId: owner._id,
    amount: 42000,
    status: 'pending',
    paymentDetails: { method: 'cash', status: 'pending' },
    timeline: [],
    save: jest.fn().mockResolvedValue(),
    ...fields
});

describe('POST /api/payments/process/:orderId', () => {
    test("refuses to pay for someone else's order", async () => {
        const order = makeOrder();
        jest.spyOn(Order, 'findById').mockResolvedValue(order);
        const txSave = jest.spyOn(Transaction.prototype, 'save');

        const res = await request(app)
            .post(`/api/payments/process/${order._id}`)
            .set('Authorization', bearer(stranger))
            .send({ paymentMethod: 'cash', amount: 1 });

        expect(res.status).toBe(403);
        expect(txSave).not.toHaveBeenCalled();
        expect(order.save).not.toHaveBeenCalled();
    });

    test('charges the order amount, not the client-supplied amount', async () => {
        const order = makeOrder();
        jest.spyOn(Order, 'findById').mockResolvedValue(order);
        let saved;
        jest.spyOn(Transaction.prototype, 'save').mockImplementation(async function () {
            saved = this;
            this.transactionNumber = 'TXN-1';
            return this;
        });

        const res = await request(app)
            .post(`/api/payments/process/${order._id}`)
            .set('Authorization', bearer(owner))
            .send({ paymentMethod: 'cash', amount: 1 });

        expect(res.status).toBe(200);
        expect(saved.amount).toBe(42000);
        expect(order.paymentDetails.status).toBe('completed');
    });

    test('refuses to charge an order twice', async () => {
        const order = makeOrder({ paymentDetails: { method: 'cash', status: 'completed' } });
        jest.spyOn(Order, 'findById').mockResolvedValue(order);

        const res = await request(app)
            .post(`/api/payments/process/${order._id}`)
            .set('Authorization', bearer(owner))
            .send({ paymentMethod: 'cash' });

        expect(res.status).toBe(409);
    });

    test('rejects unknown payment methods', async () => {
        const res = await request(app)
            .post(`/api/payments/process/${id()}`)
            .set('Authorization', bearer(owner))
            .send({ paymentMethod: 'crypto' });
        expect(res.status).toBe(400);
    });
});

describe('POST /api/orders', () => {
    test('does not create an order when the vehicle is already reserved', async () => {
        jest.spyOn(Vehicle, 'findOneAndUpdate').mockResolvedValue(null);
        jest.spyOn(Vehicle, 'exists').mockResolvedValue({ _id: id() });
        const save = jest.spyOn(Order.prototype, 'save');

        const res = await request(app)
            .post('/api/orders')
            .set('Authorization', bearer(owner))
            .send({ vehicleId: id().toString(), paymentMethod: 'cash' });

        expect(res.status).toBe(400);
        expect(save).not.toHaveBeenCalled();
        // The reservation is claimed atomically on the In Stock state
        const [filter] = Vehicle.findOneAndUpdate.mock.calls[0];
        expect(filter['availability.status']).toBe('In Stock');
    });
});

describe('GET /api/orders/:id', () => {
    const chainResolving = (value) => {
        const chain = { populate: () => chain, then: (res, rej) => Promise.resolve(value).then(res, rej) };
        return chain;
    };

    test("hides other customers' orders", async () => {
        const order = makeOrder({ userId: { _id: owner._id } });
        jest.spyOn(Order, 'findById').mockReturnValue(chainResolving(order));

        const res = await request(app)
            .get(`/api/orders/${order._id}`)
            .set('Authorization', bearer(stranger));
        expect(res.status).toBe(403);
    });

    test('lets admins view any order (regression: role was never on req.user)', async () => {
        const order = makeOrder({ userId: { _id: owner._id } });
        delete order.save;
        jest.spyOn(Order, 'findById').mockReturnValue(chainResolving(order));

        const res = await request(app)
            .get(`/api/orders/${order._id}`)
            .set('Authorization', bearer(admin));
        expect(res.status).toBe(200);
    });
});

describe('PUT /api/bookings/:id/status', () => {
    const makeBooking = () => ({
        _id: id(),
        userId: owner._id,
        status: 'pending',
        notificationsSent: [],
        save: jest.fn().mockResolvedValue()
    });

    test('a customer cannot confirm their own booking', async () => {
        const booking = makeBooking();
        jest.spyOn(Booking, 'findById').mockResolvedValue(booking);

        const res = await request(app)
            .put(`/api/bookings/${booking._id}/status`)
            .set('Authorization', bearer(owner))
            .send({ status: 'confirmed' });

        expect(res.status).toBe(403);
        expect(booking.save).not.toHaveBeenCalled();
    });

    test('a customer can cancel their own booking', async () => {
        const booking = makeBooking();
        jest.spyOn(Booking, 'findById').mockResolvedValue(booking);
        const notificationService = require('../src/services/notificationService');
        jest.spyOn(notificationService, 'sendStatusUpdate').mockResolvedValue({ success: false });

        const res = await request(app)
            .put(`/api/bookings/${booking._id}/status`)
            .set('Authorization', bearer(owner))
            .send({ status: 'cancelled' });

        expect(res.status).toBe(200);
        expect(booking.status).toBe('cancelled');
    });
});

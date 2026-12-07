const mongoose = require('mongoose');
const { generateToken } = require('../src/config/auth');
const User = require('../src/models/User');

const id = () => new mongoose.Types.ObjectId();

// Make the auth middleware resolve `user` for the token it receives.
// (The middleware calls User.findById(id).select(...).lean().)
const stubAuthUsers = (...users) => {
    const byId = new Map(users.map(u => [u._id.toString(), u]));
    return jest.spyOn(User, 'findById').mockImplementation((userId) => ({
        select: () => ({
            lean: async () => byId.get(String(userId)) || null
        })
    }));
};

const makeUser = (overrides = {}) => ({
    _id: id(),
    role: 'user',
    isActive: true,
    email: 'someone@example.com',
    name: { first: 'Test', last: 'User' },
    ...overrides
});

const bearer = (user) => `Bearer ${generateToken(user._id)}`;

module.exports = { id, stubAuthUsers, makeUser, bearer };

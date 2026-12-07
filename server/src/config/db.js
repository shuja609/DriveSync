const mongoose = require('mongoose');
const keys = require('./keys');

const connectDB = async (url = keys.database.url) => {
    await mongoose.connect(url);
    const { host, name } = mongoose.connection;
    console.log(`MongoDB connected (${host}/${name})`);
    return mongoose.connection;
};

module.exports = connectDB;

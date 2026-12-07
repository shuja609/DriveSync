// Seeds a development database with demo data, in dependency order.
// Every step DELETES the existing documents of its collections first.
require('dotenv').config();
const { execFileSync } = require('child_process');
const path = require('path');

if (process.env.NODE_ENV === 'production' && process.argv[2] !== '--force') {
    console.error('Refusing to seed: NODE_ENV is "production" and seeding deletes existing data.');
    process.exit(1);
}
if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is not set (see server/.env.example).');
    process.exit(1);
}

const steps = [
    'addTestUsers.js',      // admin@drivesync.com / user@drivesync.com (password Test@123)
    'seedDiscounts.js',     // also creates sales@drivesync.com (password Sales@123)
    'addTestVehicles.js',
    'addTestData.js',       // inquiries + bookings
    'addTestOrders.js',
    'addTestQuotations.js',
    'addTestReviews.js',
    'addTestFeedback.js',
    'addTestVideos.js'
];

for (const step of steps) {
    console.log(`\n=== ${step} ===`);
    execFileSync(process.execPath, [path.join(__dirname, step)], { stdio: 'inherit' });
}
console.log('\nSeeding complete.');

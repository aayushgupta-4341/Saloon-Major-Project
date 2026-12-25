/**
 * SANDBOX demo data for testing this module alone.
 *   node modules/appointments/seed/seed.js
 * Refuses to run unless the database name contains "sandbox" (it deletes data).
 * Prints a customer token and a stylist token.
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '..', '.env.sandbox') });
require('../models/_stubs');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const AppointmentRequest = require('../models/AppointmentRequest');

const Salon = mongoose.model('Salon');
const Stylist = mongoose.model('Stylist');
const Customer = mongoose.model('Customer');

// day offset + hour:minute in India time
const atIST = (daysAhead, h, m = 0) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysAhead);
  d.setUTCHours(h - 5, m - 30, 0, 0);
  return d;
};

async function main() {
  await mongoose.connect(process.env.MONGO_URI);
  if (!/sandbox/i.test(mongoose.connection.name)) {
    console.error(`Refusing to seed "${mongoose.connection.name}". Use a database name containing "sandbox".`);
    process.exit(1);
  }
  await Promise.all([
    Salon.deleteMany({}), Stylist.deleteMany({}),
    Customer.deleteMany({ mobileNumber: '9876500001' }), AppointmentRequest.deleteMany({}),
  ]);
  await AppointmentRequest.syncIndexes();

  const [salon] = await Salon.insertMany([
    { name: 'Bounce Stylist League', address: 'Indiranagar, Bengaluru', phone: '8885544411', rating: 4.5, description: 'Unisex salon' },
    { name: 'Naturals Salon & Spa', address: 'RR Nagar, Bengaluru', phone: '9876543210', rating: 4.2, description: 'Skin care and spa' },
  ]);
  const [rahul] = await Stylist.insertMany([
    {
      name: 'Rahul', role: 'Hair Stylist', experience: '4 Years', category: 'Men', subcategory: 'Hair Care', salon: salon._id,
      services: [
        { name: 'Hair Cut', price: 600, duration: '1 hour' },
        { name: 'Hair Dye', price: 150, duration: '50 mins' },
        { name: 'Facial', price: 150, duration: '50 mins' },
      ],
    },
  ]);
  const customer = await Customer.create({ name: 'Ashok', mobileNumber: '9876500001', age: 25, gender: 'Male', isVerified: true });

  const cut = { name: 'Hair Cut', durationMin: 60, price: 600 };
  const dye = { name: 'Hair Dye', durationMin: 50, price: 150 };
  const facial = { name: 'Facial', durationMin: 50, price: 150 };
  const base = { customer: customer._id, stylist: rahul._id, salon: salon._id, serviceAddress: 'RR Nagar, Bengaluru' };
  await AppointmentRequest.create([
    { ...base, services: [cut, dye], scheduledAt: atIST(1, 11) },
    { ...base, services: [facial], scheduledAt: atIST(2, 15) },
    {
      ...base, services: [cut], scheduledAt: atIST(3, 10), status: 'RESCHEDULE_PROPOSED',
      reschedule: { proposedAt: atIST(3, 16), previousAt: atIST(3, 10), note: 'Fully booked in the morning', expiresAt: new Date(Date.now() + 864e5) },
    },
    { ...base, services: [cut], scheduledAt: atIST(-5, 12), status: 'COMPLETED' },
  ]);

  const sign = (p) => jwt.sign(p, process.env.JWT_SECRET, { expiresIn: '30d' });
  console.log('\nSeeded 2 salons, 1 stylist (Rahul), 1 customer (Ashok), 4 requests\n');
  console.log(`Stylist id: ${rahul.id}   (services: Hair Cut, Hair Dye, Facial)\n`);
  console.log('CUSTOMER token (Ashok):\n' + sign({ mobileNumber: customer.mobileNumber }) + '\n');
  console.log('STYLIST token (Rahul):\n' + sign({ role: 'stylist', stylistId: rahul.id }) + '\n');
  await mongoose.disconnect();
}

main().catch((e) => { console.error(e); process.exit(1); });

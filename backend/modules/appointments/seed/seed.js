/**
 * Demo data for development and the final demo.
 *   npm run seed            -> adds demo data (wipes previous DEMO data first)
 * Prints ready-to-use JWTs for the demo customer and stylist.
 * Never run against a production database.
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '..', '.env.sandbox') });
require('../models/_stubs');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const Salon = require('../models/Salon');
const AppointmentRequest = require('../models/AppointmentRequest');

const Customer = mongoose.model('Customer');
const Stylist = mongoose.model('Stylist');

// Local IST helper: day offset + hour:minute in India time
const atIST = (daysAhead, h, m = 0) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysAhead);
  d.setUTCHours(h - 5, m - 30, 0, 0);
  return d;
};

const SALONS = [
  { name: 'Bounce Stylist League', type: 'UNISEX', phone: '8885544411', area: 'Indiranagar', line1: '1021/A, 12th Main, HAL 2nd Stage', pincode: '560008', lng: 77.6412, lat: 12.9719, rating: [4.5, 120], about: 'Unisex salon known for hair colouring and beard styling.', photos: ['https://picsum.photos/seed/salon1/600/450', 'https://picsum.photos/seed/salon2/600/450']  },
  { name: 'Naturals Salon & Spa', type: 'UNISEX', phone: '9876543210', area: 'RR Nagar', line1: '44, Mysore Road', pincode: '560098', lng: 77.519, lat: 12.926, rating: [4.2, 86], about: 'Skin care, spa and hair services.', photos: ['https://picsum.photos/seed/salon1/600/450', 'https://picsum.photos/seed/salon2/600/450']  },
  { name: 'Gents Edge', type: 'MEN', phone: '9123456780', area: 'Koramangala', line1: '5th Block, 80 Feet Road', pincode: '560095', lng: 77.6245, lat: 12.9352, rating: [4.7, 64], about: 'Classic cuts, fades and royale beard grooming.', photos: ['https://picsum.photos/seed/salon1/600/450', 'https://picsum.photos/seed/salon2/600/450']  },
  { name: 'Glow Studio', type: 'WOMEN', phone: '7012345678', area: 'Whitefield', line1: 'ITPL Main Road', pincode: '560066', lng: 77.75, lat: 12.9698, rating: [4.4, 51], about: 'Bridal makeup, facials and hair spa.',  photos: ['https://picsum.photos/seed/salon1/600/450', 'https://picsum.photos/seed/salon2/600/450']  },
];

async function main() {
  await mongoose.connect(process.env.MONGO_URI);
  // SAFETY: this script deletes data. Only run it on a database whose name contains "sandbox".
  if (!/sandbox/i.test(mongoose.connection.name)) {
    console.error(`Refusing to seed "${mongoose.connection.name}". Use a database name containing "sandbox".`);
    process.exit(1);
  }
  await Promise.all([Salon.deleteMany({}), Stylist.deleteMany({ name: { $in: ['Rahul', 'Henna', 'Adam', 'Pragathi'] } }), Customer.deleteMany({ mobileNumber: '9876500001' }), AppointmentRequest.deleteMany({})]);
  await AppointmentRequest.syncIndexes();
  await Salon.syncIndexes();

  const salons = await Salon.insertMany(
    SALONS.map((s) => ({
      name: s.name, type: s.type, about: s.about, phone: s.phone,
      photos: s.photos || [],
      address: { line1: s.line1, area: s.area, city: 'Bengaluru', state: 'Karnataka', pincode: s.pincode },
      location: { type: 'Point', coordinates: [s.lng, s.lat] },
      rating: { avg: s.rating[0], count: s.rating[1] },
      openingTime: '09:00', closingTime: '21:00',
    }))
  );

  const stylists = await Stylist.insertMany([
    { name: 'Rahul', role: 'Hair Stylist', experience: '4 Years', category: 'Men', subcategory: 'Hair Care', specialization: ['Hair cut', 'Herbal facial'] },
    { name: 'Henna', role: 'Body Care Expert', experience: '6 Years', category: 'Women', subcategory: 'Body Care', specialization: ['Head massage'] },
    { name: 'Adam', role: 'Barber', experience: '5 Years', category: 'Men', subcategory: 'Hair Care', specialization: ['Beard care'] },
    { name: 'Pragathi', role: 'Makeup Artist', experience: '3 Years', category: 'Women', subcategory: 'Body Care', specialization: ['Makeup'] },
  ]);
  const customer = await Customer.create({ name: 'Ashok', mobileNumber: '9876500001', age: 25, gender: 'Male', isVerified: true });

  const cut = { name: 'Hair cut', durationMin: 60, price: 600 };
  const dye = { name: 'Hair dye', durationMin: 50, price: 150 };
  const facial = { name: 'Facial', durationMin: 50, price: 150 };
  const base = { customer: customer._id, stylist: stylists[0]._id, salon: salons[0]._id, serviceAddress: 'RR Nagar, Bengaluru' };

  await AppointmentRequest.create([
    { ...base, services: [cut, dye], scheduledAt: atIST(1, 11) },                  // PENDING
    { ...base, services: [facial], scheduledAt: atIST(2, 15) },                    // PENDING
    {                                                                               // offer waiting for the customer
      ...base, services: [cut], scheduledAt: atIST(3, 10), status: 'RESCHEDULE_PROPOSED',
      reschedule: { proposedAt: atIST(3, 16), previousAt: atIST(3, 10), note: 'Fully booked in the morning', expiresAt: new Date(Date.now() + 864e5) },
    },
    { ...base, services: [cut], scheduledAt: atIST(-5, 12), status: 'COMPLETED' }, // history
  ]);

  const sign = (p) => jwt.sign(p, process.env.JWT_SECRET, { expiresIn: '30d' });
  console.log('\nSeeded', salons.length, 'salons,', stylists.length, 'stylists, 1 customer, 4 bookings\n');
  console.log('CUSTOMER token (Ashok):\n' + sign({ mobileNumber: customer.mobileNumber }) + '\n');
  console.log('STYLIST token (Rahul):\n' + sign({ role: 'stylist', stylistId: stylists[0].id }) + '\n');
  console.log('ADMIN token:\n' + sign({ role: 'admin' }) + '\n');
  await mongoose.disconnect();
}

main().catch((e) => { console.error(e); process.exit(1); });

const Salon = require('../models/Salon');
const ApiError = require('../utils/ApiError');
const escapeRegex = require('../utils/escapeRegex');

const LIST_FIELDS = {
  name: 1, type: 1, phone: 1, photos: 1, rating: 1,
  'address.area': 1, 'address.city': 1, openingTime: 1, closingTime: 1,
};

async function list({ lat, lng, radiusKm, city, area, type, q, page, limit }) {
  const match = { status: 'AA' };
  if (city) match['address.city'] = new RegExp(`^${escapeRegex(city)}$`, 'i');
  if (area) match['address.area'] = new RegExp(`^${escapeRegex(area)}$`, 'i');
  if (type) match.type = type;
  if (q) match.name = new RegExp(escapeRegex(q), 'i');

  const skip = (page - 1) * limit;
  let items;

  if (lat !== undefined) {
    // Nearest first; distanceMeters powers the "700 Meters / 1.5 Kilometers" label.
    items = await Salon.aggregate([
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [lng, lat] },
          distanceField: 'distanceMeters',
          maxDistance: radiusKm * 1000,
          spherical: true,
          query: match,
        },
      },
      { $skip: skip },
      { $limit: limit + 1 },
      { $project: { ...LIST_FIELDS, distanceMeters: { $round: ['$distanceMeters', 0] } } },
    ]);
  } else {
    items = await Salon.find(match)
      .sort({ 'rating.avg': -1, name: 1 })
      .skip(skip)
      .limit(limit + 1)
      .select(LIST_FIELDS)
      .lean();
  }

  const hasMore = items.length > limit;
  if (hasMore) items.pop();
  return { items, page, limit, hasMore };
}

async function getById(id) {
  const salon = await Salon.findOne({ _id: id, status: 'AA' }).select('-__v').lean();
  if (!salon) throw new ApiError(404, 'Salon not found', 'NOT_FOUND');
  return salon;
}

async function create(data) {
  const salon = await Salon.create({
    ...data,
    location: { type: 'Point', coordinates: [data.longitude, data.latitude] },
  });
  return salon.toObject();
}

module.exports = { list, getById, create };

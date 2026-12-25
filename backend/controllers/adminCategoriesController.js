
const mongoose = require("mongoose");

const CATEGORY_NAMES = [
  "Men",
  "Women",
  "Children",
];

const SUBCATEGORY_NAMES = [
  "Hair Care",
  "Body Care",
];

// Escape special characters in search input
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/admin/categories
const getCategories = async (req, res) => {
  try {
    const {
      search = "",
      category = "all",
      subcategory = "all",
      page = "1",
      limit = "10",
    } = req.query;

    // Validate search input
    if (
      typeof search !== "string" ||
      search.length > 100
    ) {
      return res.status(400).json({
        message: "Invalid search input",
      });
    }

    // Validate category filter
    if (
      category !== "all" &&
      !CATEGORY_NAMES.includes(category)
    ) {
      return res.status(400).json({
        message: "Invalid category filter",
      });
    }

    // Validate subcategory filter
    if (
      subcategory !== "all" &&
      !SUBCATEGORY_NAMES.includes(subcategory)
    ) {
      return res.status(400).json({
        message: "Invalid subcategory filter",
      });
    }

    // Validate pagination
    const currentPage = Number(page);
    const pageLimit = Number(limit);

    if (
      typeof page !== "string" ||
      typeof limit !== "string" ||
      !/^\d+$/.test(page) ||
      !/^\d+$/.test(limit) ||
      !Number.isSafeInteger(currentPage) ||
      !Number.isSafeInteger(pageLimit) ||
      currentPage < 1 ||
      currentPage > 10000 ||
      pageLimit < 1 ||
      pageLimit > 100
    ) {
      return res.status(400).json({
        message: "Invalid pagination values",
      });
    }

    // Use existing shared Category model
    const Category = mongoose.models.Category;

    const availability = {
      categories: Boolean(Category),
    };

    // Shared model not integrated yet
    if (!Category) {
      return res.status(200).json({
        message: "Shared category model integration pending",

        availability,

        integrationPending: true,
        resultsComplete: false,

        stats: {
          totalCategories: null,
          totalSubcategories: null,
          hairCareCategories: null,
          bodyCareCategories: null,
        },

        categories: [],

        allowedValues: {
          categories: CATEGORY_NAMES,
          subcategories: SUBCATEGORY_NAMES,
        },

        pagination: {
          currentPage,
          limit: pageLimit,
          totalRecords: null,
          totalPages: null,
        },

        updatedAt: new Date().toISOString(),
      });
    }

    // Build database filters
    const filter = {};

    if (category !== "all") {
      filter.name = category;
    }

    if (subcategory !== "all") {
      filter.subcategories = subcategory;
    }

    const searchText = search.trim();

    if (searchText) {
      const searchRegex = new RegExp(
        escapeRegex(searchText),
        "i"
      );

      filter.$or = [
        { name: searchRegex },
        { subcategories: searchRegex },
      ];

      // Search using full MongoDB ID
      if (/^[a-fA-F0-9]{24}$/.test(searchText)) {
        filter.$or.push({
          _id: new mongoose.Types.ObjectId(searchText),
        });
      }
    }

    const offset = (currentPage - 1) * pageLimit;

    // Fetch records and statistics
    const [
      records,
      totalCategories,
      totalRecords,
      hairCareCategories,
      bodyCareCategories,
      subcategoryStats,
    ] = await Promise.all([
      Category.find(filter)
        .select(
          "_id name subcategories createdAt updatedAt"
        )
        .sort({ name: 1, _id: 1 })
        .skip(offset)
        .limit(pageLimit)
        .lean(),

      Category.countDocuments(),

      Category.countDocuments(filter),

      Category.countDocuments({
        subcategories: "Hair Care",
      }),

      Category.countDocuments({
        subcategories: "Body Care",
      }),

      Category.aggregate([
        {
          $unwind: "$subcategories",
        },
        {
          $group: {
            _id: {
              categoryId: "$_id",
              subcategory: "$subcategories",
            },
          },
        },
        {
          $count: "total",
        },
      ]),
    ]);

    // Format records for Admin frontend
    const categories = records.map((record) => ({
      id: record._id.toString(),

      name: record.name,

      subcategories: Array.isArray(
        record.subcategories
      )
        ? [...new Set(record.subcategories)]
        : [],

      createdAt: record.createdAt || null,

      updatedAt: record.updatedAt || null,
    }));

    return res.status(200).json({
      message: "Categories fetched successfully",

      availability,

      integrationPending: false,
      resultsComplete: true,

      stats: {
        totalCategories,

        totalSubcategories:
          subcategoryStats[0]?.total || 0,

        hairCareCategories,

        bodyCareCategories,
      },

      categories,

      allowedValues: {
        categories: CATEGORY_NAMES,
        subcategories: SUBCATEGORY_NAMES,
      },

      pagination: {
        currentPage,

        limit: pageLimit,

        totalRecords,

        totalPages: Math.ceil(
          totalRecords / pageLimit
        ),
      },

      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error(
      "Admin category fetch error:",
      error.message
    );

    return res.status(500).json({
      message: "Failed to fetch categories",
    });
  }
};

module.exports = {
  getCategories,
};

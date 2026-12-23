import { useState, useEffect } from "react";
import "./Admin.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const PAGE_LIMIT = 10;

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function AdminCategories({ token, onLogout }) {
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState(null);
  const [availability, setAvailability] = useState(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [subcategoryFilter, setSubcategoryFilter] =
    useState("all");

  const [allowedValues, setAllowedValues] = useState({
    categories: ["Men", "Women", "Children"],
    subcategories: ["Hair Care", "Body Care"],
  });

  const [selectedCategory, setSelectedCategory] =
    useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);

  const [integrationPending, setIntegrationPending] =
    useState(false);

  const [resultsComplete, setResultsComplete] =
    useState(false);

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch categories from protected API
  useEffect(() => {
    if (!token) {
      setLoading(false);
      setError("Admin authentication required.");
      return;
    }

    const controller = new AbortController();

    setLoading(true);
    setError("");
    setSelectedCategory(null);

    const fetchCategories = async () => {
      try {
        const params = new URLSearchParams({
          search: search.trim(),
          category: categoryFilter,
          subcategory: subcategoryFilter,
          page: String(page),
          limit: String(PAGE_LIMIT),
        });

        const response = await fetch(
          `${API_URL}/api/admin/categories?${params.toString()}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        if (controller.signal.aborted) return;

        if (
          response.status === 401 ||
          response.status === 403
        ) {
          setError("Admin session expired or access denied.");
          onLogout?.();
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch categories"
          );
        }

        if (
          !Array.isArray(data.categories) ||
          !data.stats
        ) {
          throw new Error("Invalid Category API response");
        }

        if (controller.signal.aborted) return;

        setCategories(data.categories);
        setStats(data.stats);
        setAvailability(data.availability);

        setIntegrationPending(
          Boolean(data.integrationPending)
        );

        setResultsComplete(
          Boolean(data.resultsComplete)
        );

        setPagination(data.pagination);
        setUpdatedAt(data.updatedAt);

        if (data.allowedValues) {
          setAllowedValues(data.allowedValues);
        }
      } catch (err) {
        if (
          err.name === "AbortError" ||
          controller.signal.aborted
        ) {
          return;
        }

        setError(
          err.message === "Failed to fetch"
            ? "Unable to connect to the backend server."
            : err.message || "Unable to fetch categories"
        );

        setCategories([]);
        setStats(null);
        setAvailability(null);
        setPagination(null);
        setUpdatedAt(null);
        setIntegrationPending(false);
        setResultsComplete(false);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    const timeout = setTimeout(fetchCategories, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [
    token,
    search,
    categoryFilter,
    subcategoryFilter,
    page,
    refreshKey,
    onLogout,
  ]);

  // Format statistics
  const getStatValue = (value) => {
    if (loading) return "...";

    if (
      error ||
      value === null ||
      value === undefined
    ) {
      return "\u2014";
    }

    return Number(value).toLocaleString("en-IN");
  };

  const categoryStats = [
    {
      title: "Total Categories",
      value: stats?.totalCategories,
      icon: "\u25A4",
      color: "blue",
      description: "All registered categories",
    },
    {
      title: "Total Subcategories",
      value: stats?.totalSubcategories,
      icon: "\u25A6",
      color: "green",
      description: "Category and subcategory combinations",
    },
    {
      title: "Hair Care Categories",
      value: stats?.hairCareCategories,
      icon: "\u2702",
      color: "orange",
      description: "Categories offering hair care",
    },
    {
      title: "Body Care Categories",
      value: stats?.bodyCareCategories,
      icon: "\u2726",
      color: "purple",
      description: "Categories offering body care",
    },
  ];

  // Reset filters
  const resetFilters = () => {
    setSearch("");
    setCategoryFilter("all");
    setSubcategoryFilter("all");
    setPage(1);
  };

  // Refresh records
  const refreshCategories = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const canGoPrevious =
    !loading && !error && page > 1;

  const canGoNext =
    !loading &&
    !error &&
    resultsComplete &&
    pagination?.totalPages != null &&
    page < pagination.totalPages;

  return (
    <div className="admin-categories-page">

      {/* PAGE HEADING */}
      <section className="admin-welcome">
        <div>
          <h1>Category Management</h1>

          <p>
            Monitor and manage salon service categories
            and subcategories.
          </p>
        </div>
      </section>

      {/* API CONNECTION STATUS */}
      <section
        className="admin-panel"
        style={{ marginBottom: "20px" }}
      >
        <div className="admin-panel-header">
          <div>
            <h3>Category API Status</h3>

            <p role="status">
              {loading
                ? "Fetching category information..."
                : error
                ? "Unable to connect to Category API"
                : "Connected to protected Category API"}
            </p>

            {!loading && !error && updatedAt && (
              <p style={{ marginTop: "6px" }}>
                Last updated:{" "}
                {new Date(updatedAt).toLocaleString(
                  "en-IN"
                )}
              </p>
            )}
          </div>

          <button
            type="button"
            className="admin-outline-button"
            onClick={refreshCategories}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {error && (
          <div
            className="admin-demo-notice"
            role="alert"
          >
            {error}
          </div>
        )}

        {!loading && !error && integrationPending && (
          <div className="admin-demo-notice">
            <strong>
              Shared Category Model Integration Pending
            </strong>

            <p style={{ marginTop: "6px" }}>
              The Category API is connected successfully.
              Actual category records will appear after
              the shared Category model is integrated.
            </p>

            <p style={{ marginTop: "6px" }}>
              Category model:{" "}
              {availability?.categories
                ? "Available"
                : "Not integrated"}
            </p>
          </div>
        )}

        <p style={{ marginTop: "12px", fontSize: "13px" }}>
          Adding, editing and deleting categories will
          be enabled after the category management
          workflow is finalized.
        </p>
      </section>

      {/* STATISTICS CARDS */}
      <section
        className="admin-stats-grid"
        aria-busy={loading}
      >
        {categoryStats.map((stat) => (
          <article
            className="admin-stat-card"
            key={stat.title}
          >
            <div className="admin-stat-top">
              <span>{stat.title}</span>

              <div
                className={`admin-stat-icon ${stat.color}`}
              >
                {stat.icon}
              </div>
            </div>

            <h2>{getStatValue(stat.value)}</h2>

            <p>{stat.description}</p>
          </article>
        ))}
      </section>

      {/* CATEGORY RECORDS */}
      <section className="admin-panel">

        <div className="admin-panel-header">
          <div>
            <h3>Registered Categories</h3>
            <p>Review categories and subcategories</p>
          </div>

          <span className="admin-panel-tag">
            {loading
              ? "Loading..."
              : error || !resultsComplete
              ? "Count unavailable"
              : `${pagination?.totalRecords ?? 0} categories`}
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="admin-filter-bar">

          <div className="admin-search-field">
            <label htmlFor="admin-category-search">
              Search Categories
            </label>

            <input
              id="admin-category-search"
              type="search"
              placeholder="Search category or subcategory..."
              maxLength={100}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="admin-filter-field">
            <label htmlFor="admin-category-filter">
              Category
            </label>

            <select
              id="admin-category-filter"
              value={categoryFilter}
              onChange={(event) => {
                setCategoryFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">
                All Categories
              </option>

              {allowedValues.categories.map((category) => (
                <option
                  key={category}
                  value={category}
                >
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-filter-field">
            <label htmlFor="admin-subcategory-filter">
              Subcategory
            </label>

            <select
              id="admin-subcategory-filter"
              value={subcategoryFilter}
              onChange={(event) => {
                setSubcategoryFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">
                All Subcategories
              </option>

              {allowedValues.subcategories.map(
                (subcategory) => (
                  <option
                    key={subcategory}
                    value={subcategory}
                  >
                    {subcategory}
                  </option>
                )
              )}
            </select>
          </div>

          <button
            type="button"
            className="admin-outline-button"
            onClick={resetFilters}
          >
            Reset Filters
          </button>
        </div>

        {/* CATEGORY TABLE */}
        <div className="admin-table-wrapper">
          <table className="admin-table">

            <thead>
              <tr>
                <th>Category ID</th>
                <th>Category Name</th>
                <th>Subcategories</th>
                <th>Total Subcategories</th>
                <th>Created Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="admin-empty-state"
                  >
                    Loading category records...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={6}
                    className="admin-empty-state"
                  >
                    Unable to load category records.
                    Please try refreshing.
                  </td>
                </tr>
              ) : integrationPending ? (
                <tr>
                  <td
                    colSpan={6}
                    className="admin-empty-state"
                  >
                    Category records will be available
                    after shared model integration.
                  </td>
                </tr>
              ) : categories.length > 0 ? (
                categories.map((category) => (
                  <tr key={category.id}>

                    <td title={category.id}>
                      {category.id
                        ? category.id.slice(-8)
                        : "\u2014"}
                    </td>

                    <td>
                      <div className="admin-user-name">
                        <div className="admin-user-avatar">
                          {"\u25A4"}
                        </div>

                        <span>{category.name}</span>
                      </div>
                    </td>

                    <td>
                      {category.subcategories?.length
                        ? category.subcategories.join(", ")
                        : "Not available"}
                    </td>

                    <td>
                      {category.subcategories?.length ?? 0}
                    </td>

                    <td>
                      {formatDate(category.createdAt)}
                    </td>

                    <td>
                      <button
                        type="button"
                        className="admin-outline-button"
                        onClick={() =>
                          setSelectedCategory(category)
                        }
                      >
                        View
                      </button>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="admin-empty-state"
                  >
                    No categories found matching your
                    filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div
          className="admin-table-footer"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <span>
            {loading
              ? "Loading records..."
              : error
              ? "Records unavailable"
              : resultsComplete
              ? `Showing ${categories.length} of ${
                  pagination?.totalRecords ?? 0
                } matching categories`
              : "Total records unavailable"}
          </span>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <button
              type="button"
              className="admin-outline-button"
              disabled={!canGoPrevious}
              onClick={() =>
                setPage((previous) =>
                  Math.max(1, previous - 1)
                )
              }
            >
              Previous
            </button>

            <span>
              Page {page}
              {resultsComplete &&
              pagination?.totalPages > 0
                ? ` of ${pagination.totalPages}`
                : ""}
            </span>

            <button
              type="button"
              className="admin-outline-button"
              disabled={!canGoNext}
              onClick={() =>
                setPage((previous) => previous + 1)
              }
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {/* CATEGORY DETAILS POPUP */}
      {selectedCategory && (
        <div
          className="admin-modal-overlay"
          onClick={() => setSelectedCategory(null)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setSelectedCategory(null);
            }
          }}
        >
          <section
            className="admin-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-details-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-header">
              <h3 id="category-details-title">
                Category Details
              </h3>

              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setSelectedCategory(null)}
                aria-label="Close category details"
                autoFocus
              >
                {"\u00D7"}
              </button>
            </div>

            <div className="admin-user-profile">
              <div className="admin-large-avatar">
                {"\u25A4"}
              </div>

              <h2>{selectedCategory.name}</h2>

              <p>Service Category</p>
            </div>

            <div className="admin-user-details-grid">

              <div>
                <label>Category ID</label>

                <p style={{ overflowWrap: "anywhere" }}>
                  {selectedCategory.id}
                </p>
              </div>

              <div>
                <label>Category Name</label>
                <p>{selectedCategory.name}</p>
              </div>

              <div>
                <label>Subcategories</label>

                <p>
                  {selectedCategory.subcategories?.length
                    ? selectedCategory.subcategories.join(", ")
                    : "Not available"}
                </p>
              </div>

              <div>
                <label>Total Subcategories</label>

                <p>
                  {selectedCategory.subcategories?.length ?? 0}
                </p>
              </div>

              <div>
                <label>Created Date</label>

                <p>
                  {formatDate(selectedCategory.createdAt)}
                </p>
              </div>

              <div>
                <label>Last Updated</label>

                <p>
                  {formatDate(selectedCategory.updatedAt)}
                </p>
              </div>

            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-primary-button"
                onClick={() => setSelectedCategory(null)}
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}

    </div>
  );
}

export default AdminCategories;
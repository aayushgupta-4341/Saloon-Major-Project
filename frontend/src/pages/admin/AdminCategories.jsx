import { useState } from "react";
import "./Admin.css";

// Temporary category records
const initialCategories = [
  {
    id: "CAT001",
    name: "Haircut",
    audience: "Unisex",
    description: "Professional hair cutting services",
    status: "Active",
  },
  {
    id: "CAT002",
    name: "Hair Styling",
    audience: "Unisex",
    description: "Hair styling for different occasions",
    status: "Active",
  },
  {
    id: "CAT003",
    name: "Hair Coloring",
    audience: "Unisex",
    description: "Hair coloring and highlights",
    status: "Active",
  },
  {
    id: "CAT004",
    name: "Facial",
    audience: "Unisex",
    description: "Facial and skincare services",
    status: "Active",
  },
  {
    id: "CAT005",
    name: "Hair Spa",
    audience: "Unisex",
    description: "Hair care and spa treatments",
    status: "Active",
  },
  {
    id: "CAT006",
    name: "Manicure",
    audience: "Unisex",
    description: "Hand and nail care services",
    status: "Active",
  },
  {
    id: "CAT007",
    name: "Pedicure",
    audience: "Unisex",
    description: "Foot and nail care services",
    status: "Active",
  },
  {
    id: "CAT008",
    name: "Bridal Makeup",
    audience: "Women",
    description: "Makeup services for bridal occasions",
    status: "Inactive",
  },
];

const emptyForm = {
  name: "",
  audience: "Unisex",
  description: "",
};

function AdminCategories() {
  const [categories, setCategories] = useState(
    initialCategories
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [audienceFilter, setAudienceFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [confirmAction, setConfirmAction] = useState(null);

  // Category statistics
  const totalCategories = categories.length;

  const activeCategories = categories.filter(
    (category) => category.status === "Active"
  ).length;

  const inactiveCategories = categories.filter(
    (category) => category.status === "Inactive"
  ).length;

  const stats = [
    {
      title: "Total Categories",
      value: totalCategories,
      icon: "\u25A4",
      color: "blue",
      description: "All service categories",
    },
    {
      title: "Active Categories",
      value: activeCategories,
      icon: "\u2713",
      color: "green",
      description: "Available categories",
    },
    {
      title: "Inactive Categories",
      value: inactiveCategories,
      icon: "\u2212",
      color: "orange",
      description: "Disabled categories",
    },
  ];

  // Search and filter categories
  const filteredCategories = categories.filter((category) => {
    const searchValue = search.trim().toLowerCase();

    const matchesSearch = [
      category.id,
      category.name,
      category.description,
      category.audience,
    ].some((value) =>
      value.toLowerCase().includes(searchValue)
    );

    const matchesStatus =
      statusFilter === "All" ||
      category.status === statusFilter;

    const matchesAudience =
      audienceFilter === "All" ||
      category.audience === audienceFilter;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesAudience
    );
  });

  // Reset filters
  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setAudienceFilter("All");
  };

  // Open add category form
  const openAddForm = () => {
    setEditingCategory(null);
    setFormData({ ...emptyForm });
    setError("");
    setMessage("");
    setShowForm(true);
  };

  // Open edit category form
  const openEditForm = (category) => {
    setEditingCategory(category);

    setFormData({
      name: category.name,
      audience: category.audience,
      description: category.description,
    });

    setError("");
    setMessage("");
    setShowForm(true);
  };

  // Close category form
  const closeForm = () => {
    setShowForm(false);
    setEditingCategory(null);
    setFormData({ ...emptyForm });
    setError("");
  };

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  // Add or update category
  const handleSubmit = (event) => {
    event.preventDefault();

    const name = formData.name.trim().replace(/\s+/g, " ");
    const description = formData.description.trim();

    // Name validation
    if (name.length < 3 || name.length > 50) {
      setError(
        "Category name must contain 3 to 50 characters."
      );
      return;
    }

    if (!/^[A-Za-z0-9][A-Za-z0-9 &'-]*$/.test(name)) {
      setError(
        "Please enter a valid category name."
      );
      return;
    }

    // Audience validation
    if (
      !["Men", "Women", "Unisex"].includes(
        formData.audience
      )
    ) {
      setError("Please select a valid audience.");
      return;
    }

    // Description validation
    if (
      description.length < 5 ||
      description.length > 200
    ) {
      setError(
        "Description must contain 5 to 200 characters."
      );
      return;
    }

    // Duplicate category validation
    const duplicate = categories.some(
      (category) =>
        category.name.toLowerCase() ===
          name.toLowerCase() &&
        category.audience === formData.audience &&
        category.id !== editingCategory?.id
    );

    if (duplicate) {
      setError(
        "This category already exists for the selected audience."
      );
      return;
    }

    if (editingCategory) {
      // Update existing category
      setCategories((previous) =>
        previous.map((category) =>
          category.id === editingCategory.id
            ? {
                ...category,
                name,
                audience: formData.audience,
                description,
              }
            : category
        )
      );

      setMessage("Category updated successfully.");
    } else {
      // Generate a new category ID
      const nextNumber =
        Math.max(
          0,
          ...categories.map((category) =>
            Number(category.id.replace("CAT", ""))
          )
        ) + 1;

      const newCategory = {
        id: `CAT${String(nextNumber).padStart(3, "0")}`,
        name,
        audience: formData.audience,
        description,
        status: "Active",
      };

      setCategories((previous) => [
        ...previous,
        newCategory,
      ]);

      setMessage("Category added successfully.");
    }

    resetFilters();
    closeForm();
  };

  // Request status change
  const requestStatusChange = (category) => {
    setMessage("");

    setConfirmAction({
      category,
      newStatus:
        category.status === "Active"
          ? "Inactive"
          : "Active",
    });
  };

  // Confirm status change
  const updateCategoryStatus = () => {
    if (!confirmAction) return;

    const { category, newStatus } = confirmAction;

    setCategories((previous) =>
      previous.map((item) =>
        item.id === category.id
          ? {
              ...item,
              status: newStatus,
            }
          : item
      )
    );

    setMessage(
      `${category.name} ${
        newStatus === "Active"
          ? "activated"
          : "deactivated"
      } successfully.`
    );

    setConfirmAction(null);
  };

  return (
    <div className="admin-categories-page">

      {/* PAGE HEADING */}
      <section className="admin-welcome">
        <div>
          <h1>Category Management</h1>

          <p>
            Organize and manage service categories
            available on the platform.
          </p>
        </div>

        <button
          type="button"
          className="admin-primary-button"
          onClick={openAddForm}
        >
          + Add Category
        </button>
      </section>

      {/* STATISTICS */}
      <section className="admin-stats-grid admin-category-stats">

        {stats.map((stat) => (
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

            <h2>{stat.value}</h2>
            <p>{stat.description}</p>
          </article>
        ))}

      </section>

      {/* SUCCESS MESSAGE */}
      {message && (
        <div
          className="admin-success-message"
          role="status"
        >
          <span>{"\u2713"} {message}</span>

          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss message"
          >
            {"\u00D7"}
          </button>
        </div>
      )}

      {/* CATEGORY TABLE */}
      <section className="admin-panel">

        <div className="admin-panel-header">
          <div>
            <h3>Service Categories</h3>
            <p>Manage all available categories</p>
          </div>

          <span className="admin-panel-tag">
            {filteredCategories.length} categories
          </span>
        </div>

        {/* FILTERS */}
        <div className="admin-filter-bar">

          <div className="admin-search-field">

            <label htmlFor="category-search">
              Search Categories
            </label>

            <input
              id="category-search"
              type="search"
              placeholder="Search category name..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

          </div>

          <div className="admin-filter-field">

            <label htmlFor="category-audience">
              Audience
            </label>

            <select
              id="category-audience"
              value={audienceFilter}
              onChange={(event) =>
                setAudienceFilter(event.target.value)
              }
            >
              <option value="All">All Audiences</option>
              <option value="Men">Men</option>
              <option value="Women">Women</option>
              <option value="Unisex">Unisex</option>
            </select>

          </div>

          <div className="admin-filter-field">

            <label htmlFor="category-status">
              Status
            </label>

            <select
              id="category-status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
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

        {/* TABLE */}
        <div className="admin-table-wrapper">

          <table className="admin-table admin-categories-table">

            <thead>
              <tr>
                <th>Category ID</th>
                <th>Category Name</th>
                <th>Audience</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {filteredCategories.length > 0 ? (
                filteredCategories.map((category) => (
                  <tr key={category.id}>

                    <td>{category.id}</td>

                    <td>
                      <div className="admin-category-name">

                        <div className="admin-category-icon">
                          {"\u25A4"}
                        </div>

                        <strong>{category.name}</strong>

                      </div>
                    </td>

                    <td>
                      <span className="admin-role-label">
                        {category.audience}
                      </span>
                    </td>

                    <td className="admin-category-description">
                      {category.description}
                    </td>

                    <td>
                      <span
                        className={`admin-status ${
                          category.status === "Active"
                            ? "confirmed"
                            : "cancelled"
                        }`}
                      >
                        {category.status}
                      </span>
                    </td>

                    <td>

                      <div className="admin-category-actions">

                        <button
                          type="button"
                          className="admin-outline-button"
                          onClick={() =>
                            openEditForm(category)
                          }
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className={
                            category.status === "Active"
                              ? "admin-suspend-button"
                              : "admin-approve-button"
                          }
                          onClick={() =>
                            requestStatusChange(category)
                          }
                        >
                          {category.status === "Active"
                            ? "Deactivate"
                            : "Activate"}
                        </button>

                      </div>

                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="admin-empty-state"
                  >
                    No categories found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

        <div className="admin-table-footer">
          Showing {filteredCategories.length} of{" "}
          {totalCategories} categories
        </div>

      </section>

      {/* ADD / EDIT CATEGORY POPUP */}
      {showForm && (
        <div
          className="admin-modal-overlay"
          onClick={closeForm}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              closeForm();
            }
          }}
        >

          <section
            className="admin-modal admin-category-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-form-title"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="admin-modal-header">

              <h3 id="category-form-title">
                {editingCategory
                  ? "Edit Category"
                  : "Add New Category"}
              </h3>

              <button
                type="button"
                className="admin-modal-close"
                onClick={closeForm}
                aria-label="Close category form"
              >
                {"\u00D7"}
              </button>

            </div>

            <form
              className="admin-category-form"
              onSubmit={handleSubmit}
            >

              {error && (
                <div
                  className="admin-form-error"
                  role="alert"
                >
                  {error}
                </div>
              )}

              <div className="admin-category-form-field">

                <label htmlFor="category-name">
                  Category Name *
                </label>

                <input
                  id="category-name"
                  name="name"
                  type="text"
                  placeholder="Enter category name"
                  value={formData.name}
                  onChange={handleChange}
                  maxLength={50}
                  required
                  autoFocus
                />

              </div>

              <div className="admin-category-form-field">

                <label htmlFor="form-audience">
                  Target Audience *
                </label>

                <select
                  id="form-audience"
                  name="audience"
                  value={formData.audience}
                  onChange={handleChange}
                  required
                >
                  <option value="Unisex">Unisex</option>
                  <option value="Men">Men</option>
                  <option value="Women">Women</option>
                </select>

              </div>

              <div className="admin-category-form-field">

                <label htmlFor="category-description">
                  Description *
                </label>

                <textarea
                  id="category-description"
                  name="description"
                  placeholder="Enter category description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  maxLength={200}
                  required
                />

                <small className="admin-character-count">
                  {formData.description.length}/200
                </small>

              </div>

              {!editingCategory && (
                <div className="admin-category-form-note">
                  New categories are active by default.
                </div>
              )}

              <div className="admin-category-form-buttons">

                <button
                  type="button"
                  className="admin-outline-button"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-primary-button"
                >
                  {editingCategory
                    ? "Save Changes"
                    : "Add Category"}
                </button>

              </div>

            </form>

          </section>

        </div>
      )}

      {/* STATUS CONFIRMATION POPUP */}
      {confirmAction && (
        <div
          className="admin-modal-overlay"
          onClick={() => setConfirmAction(null)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setConfirmAction(null);
            }
          }}
        >

          <section
            className="admin-modal admin-confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-confirm-title"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="admin-modal-header">

              <h3 id="category-confirm-title">
                Confirm Status Change
              </h3>

              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setConfirmAction(null)}
                aria-label="Close confirmation"
              >
                {"\u00D7"}
              </button>

            </div>

            <div className="admin-confirm-content">

              <div className="admin-confirm-icon">
                !
              </div>

              <h3>
                {confirmAction.newStatus === "Active"
                  ? "Activate Category?"
                  : "Deactivate Category?"}
              </h3>

              <p>
                Are you sure you want to{" "}
                {confirmAction.newStatus === "Active"
                  ? "activate"
                  : "deactivate"}{" "}
                <strong>
                  {confirmAction.category.name}
                </strong>
                ?
              </p>

              <div className="admin-confirm-note">
                This change affects the sample category
                status only. Backend integration is pending.
              </div>

            </div>

            <div className="admin-modal-footer">

              <button
                type="button"
                className="admin-outline-button"
                onClick={() => setConfirmAction(null)}
                autoFocus
              >
                Cancel
              </button>

              <button
                type="button"
                className={
                  confirmAction.newStatus === "Active"
                    ? "admin-approve-button"
                    : "admin-suspend-button"
                }
                onClick={updateCategoryStatus}
              >
                Confirm
              </button>

            </div>

          </section>

        </div>
      )}

    </div>
  );
}

export default AdminCategories;
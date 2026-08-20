import { useEffect, useState } from "react";
import { Tag, Eye, Users, Search, X, Bed, Layers, Building, Sparkles, CheckCircle2, Info } from "lucide-react";

import PageHeader from "../../components/PageHeader/PageHeader";
import Modal from "../../components/Modal/Modal";
import "./RoomTypes.css";

export default function RoomTypes() {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [search, setSearch] = useState("");
  const [capacityFilter, setCapacityFilter] = useState("any");
  const [priceFilter, setPriceFilter] = useState("any");
  const [sortBy, setSortBy] = useState("default");
  const [loadingDetailsFor, setLoadingDetailsFor] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/room-categories/"
      );


      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const applyFilters = () => {
    let out = categories.slice();

    if (search.trim()) {
      out = out.filter((c) =>
        c.category_name.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (capacityFilter !== "any") {
      if (capacityFilter === "1-2") out = out.filter((c) => c.max_guest_capacity <= 2);
      if (capacityFilter === "3-4") out = out.filter((c) => c.max_guest_capacity >= 3 && c.max_guest_capacity <= 4);
      if (capacityFilter === "5+") out = out.filter((c) => c.max_guest_capacity >= 5);
    }

    if (priceFilter !== "any") {
      if (priceFilter === "lt1000") out = out.filter((c) => Number(c.base_nightly_rate) < 1000);
      if (priceFilter === "1000-3000") out = out.filter((c) => Number(c.base_nightly_rate) >= 1000 && Number(c.base_nightly_rate) <= 3000);
      if (priceFilter === "gt3000") out = out.filter((c) => Number(c.base_nightly_rate) > 3000);
    }

    if (sortBy === "rate-asc") out.sort((a, b) => Number(a.base_nightly_rate) - Number(b.base_nightly_rate));
    if (sortBy === "rate-desc") out.sort((a, b) => Number(b.base_nightly_rate) - Number(a.base_nightly_rate));
    if (sortBy === "rooms-desc") out.sort((a, b) => Number(b.total_rooms) - Number(a.total_rooms));

    return out;
  };

  const visibleCategories = applyFilters();

  const resetFilters = () => {
    setSearch("");
    setCapacityFilter("any");
    setPriceFilter("any");
    setSortBy("default");
  };

  const clearSearch = () => setSearch("");

  const fetchCategoryDetails = async (id) => {
    try {
      setLoadingDetailsFor(id);
      const res = await fetch(`http://127.0.0.1:8000/api/room-categories/${id}/`);
      const data = await res.json();
      setSelectedCategory(data);
    } catch (err) {
      console.error("Error fetching category details:", err);
    } finally {
      setLoadingDetailsFor(null);
    }
  };

  const getAmenitiesList = (cat) => {
    if (!cat) return [];
    let raw = cat.category_amenities || cat.amenities || cat.included_amenities;
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        return raw.split(',').map(s => s.trim().replace(/^['"\[\]]+|['"\[\]]+$/g, '')).filter(Boolean);
      }
    }
    return [];
  };

  return (
    <div className="page-shell room-types-page">

      <PageHeader
        title="Room Categories & Types"
        subtitle="Manage room categories, pricing, and guest capacity."
        icon={Tag}
      />

      <div className="room-types-card">

        {/* Controls: Search + Filters */}
        <div className="room-types-controls">
          <div className="search-box-wrapper">
            <Search className="search-icon" size={16} />
            <input
              className="search-input"
              type="text"
              placeholder="Search room category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button className="search-clear-btn" onClick={clearSearch} title="Clear">
                <X size={12} />
              </button>
            )}
          </div>

          <div className="filter-group">
            <div className="filter-select-wrapper">
              <Users className="filter-icon" size={14} />
              <select className="filter-select" value={capacityFilter} onChange={(e) => setCapacityFilter(e.target.value)}>
                <option value="any">Capacity: Any</option>
                <option value="1-2">1-2 Guests</option>
                <option value="3-4">3-4 Guests</option>
                <option value="5+">5+ Guests</option>
              </select>
            </div>

            <div className="filter-select-wrapper">
              <Tag className="filter-icon" size={14} />
              <select className="filter-select" value={priceFilter} onChange={(e) => setPriceFilter(e.target.value)}>
                <option value="any">Price: Any</option>
                <option value="lt1000">Under ₹1000</option>
                <option value="1000-3000">₹1000 - ₹3000</option>
                <option value="gt3000">Over ₹3000</option>
              </select>
            </div>

            <div className="filter-select-wrapper">
              <select className="filter-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="default">Sort: Default</option>
                <option value="rate-asc">Rate: Low → High</option>
                <option value="rate-desc">Rate: High → Low</option>
                <option value="rooms-desc">Most Rooms</option>
              </select>
            </div>

            <button className="reset-filters-btn" onClick={resetFilters}>Reset</button>
          </div>
        </div>

        {/* Table */}
        <div className="table-wrap">

          <table className="room-types-table">

            <thead>
              <tr>
                <th className="col-category">Category Name</th>
                <th className="col-code">Code</th>
                <th className="col-rate">Nightly Rate</th>
                <th className="col-capacity">Capacity</th>
                <th className="col-rooms">Total Rooms</th>
                <th className="col-action text-right">Action</th>
              </tr>
            </thead>

            <tbody>

              {visibleCategories.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-td">
                    <div className="empty-state-container">
                      <Layers className="empty-icon" size={32} />
                      <h4>No Room Categories Found</h4>
                      <p>Try adjusting your search query or reset your filters.</p>
                      <button className="reset-filters-btn inline-reset" onClick={resetFilters}>
                        Reset Filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                visibleCategories.map((category) => (
                  <tr key={category.id}>

                    <td className="col-category">
                      <div className="category-title-wrap">
                        <div className="category-icon-box">
                          <Bed size={18} />
                        </div>
                        <div className="category-text-group">
                          <div className="room-type-title">{category.category_name}</div>
                          {category.category_description && (
                            <div className="room-type-sub">{category.category_description}</div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="col-code">
                      <span className="category-code-badge">{category.category_code}</span>
                    </td>

                    <td className="col-rate">
                      <span className="price-text-badge">
                        ₹{Number(category.base_nightly_rate).toLocaleString("en-IN")}
                      </span>
                    </td>

                    <td className="col-capacity">
                      <span className="capacity-badge">
                        <Users size={13} />
                        {category.max_guest_capacity} Guests
                      </span>
                    </td>

                    <td className="col-rooms">
                      <span className="count-badge">
                        <Bed size={13} />
                        {category.total_rooms} Rooms
                      </span>
                    </td>

                    <td className="col-action text-right">
                      <button
                        className="btn-view-details"
                        onClick={() => fetchCategoryDetails(category.id)}
                        disabled={loadingDetailsFor === category.id}
                      >
                        {loadingDetailsFor === category.id ? (
                          "Loading..."
                        ) : (
                          <>
                            <Eye size={14} /> View
                          </>
                        )}
                      </button>
                    </td>

                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>
      </div>

      {/* Details Modal */}
      <Modal
        open={Boolean(selectedCategory)}
        title="Room Category Details"
        onClose={() => setSelectedCategory(null)}
      >

        {selectedCategory && (
          <div className="category-details-card">

            {/* Header Section */}
            <div className="details-header-tag">
              <div className="details-header-left">
                <div className="category-modal-icon">
                  <Layers size={22} />
                </div>
                <div>
                  <h3>{selectedCategory.category_name}</h3>
                  <span className="category-subtitle">
                    {selectedCategory.hotel_details?.hotel_name || "PMS Property Category"}
                  </span>
                </div>
              </div>
              <div className="details-header-badges">
                <span className="category-code-badge lg">{selectedCategory.category_code}</span>
                <span className="status-live-pill">
                  <span className="pulse-dot"></span> Active
                </span>
              </div>
            </div>

            {/* Key Metrics Grid */}
            <div className="details-grid">
              <div className="details-item">
                <span className="details-label">Base Nightly Rate</span>
                <span className="details-value price">
                  ₹{Number(selectedCategory.base_nightly_rate).toLocaleString("en-IN")}
                  <span className="per-night-label">/ night</span>
                </span>
              </div>

              <div className="details-item">
                <span className="details-label">Max Guest Capacity</span>
                <span className="details-value">
                  <Users size={15} className="details-item-icon" />
                  {selectedCategory.max_guest_capacity} Guests
                </span>
              </div>

              <div className="details-item">
                <span className="details-label">Total Inventory</span>
                <span className="details-value">
                  <Bed size={15} className="details-item-icon" />
                  {selectedCategory.total_rooms} Rooms
                </span>
              </div>

              {selectedCategory.hotel_details && (
                <div className="details-item">
                  <span className="details-label">Assigned Property</span>
                  <span className="details-value">
                    <Building size={15} className="details-item-icon" />
                    {selectedCategory.hotel_details.hotel_name}
                  </span>
                </div>
              )}
            </div>

            {/* Description Card */}
            {selectedCategory.category_description && (
              <div className="details-description-box">
                <span className="details-section-title">
                  <Info size={14} /> Description & Overview
                </span>
                <p>{selectedCategory.category_description}</p>
              </div>
            )}

            {/* Category Amenities */}
            {getAmenitiesList(selectedCategory).length > 0 && (
              <div className="details-amenities-box">
                <span className="details-section-title">
                  <Sparkles size={14} /> Included Amenities
                </span>
                <div className="amenities-chips-grid">
                  {getAmenitiesList(selectedCategory).map((amenity, idx) => (
                    <div key={idx} className="amenity-chip">
                      <CheckCircle2 size={13} className="chip-icon" />
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

      </Modal>

    </div>
  );
}
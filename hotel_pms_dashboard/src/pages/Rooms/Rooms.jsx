import { useEffect, useState } from "react";
import { BedDouble, Search, X, Users, Tag, ChevronLeft, ChevronRight, Eye, Layers, Filter, Building, Sparkles, CheckCircle2, Info, Clock } from "lucide-react";

import PageHeader from "../../components/PageHeader/PageHeader";
import Modal from "../../components/Modal/Modal";
import StatusBadge from "../../components/StatusBadge/StatusBadge";
import "./Rooms.css";

const API_URL = "http://127.0.0.1:8000/api/rooms/";

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [loadingDetailsFor, setLoadingDetailsFor] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("any");
  const [floorFilter, setFloorFilter] = useState("any");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error("Failed to fetch rooms");
      }
      const data = await response.json();
      const roomData = Array.isArray(data) ? data : data.results || [];
      setRooms(roomData);
    } catch (err) {
      console.error("GET Rooms Error:", err);
      setError("Unable to load rooms from server.");
    } finally {
      setLoading(false);
    }
  };

  const fetchRoomDetails = async (id) => {
    try {
      setLoadingDetailsFor(id);
      const response = await fetch(`${API_URL}${id}/`);
      if (response.ok) {
        const data = await response.json();
        setSelectedRoom(data);
      } else {
        const fallback = rooms.find((r) => r.id === id);
        setSelectedRoom(fallback || null);
      }
    } catch (err) {
      console.error("Error fetching room details:", err);
      const fallback = rooms.find((r) => r.id === id);
      setSelectedRoom(fallback || null);
    } finally {
      setLoadingDetailsFor(null);
    }
  };

  const availableFloors = Array.from(
    new Set(rooms.map((r) => String(r.floor || "1")))
  ).sort();

  const applyFilters = () => {
    let out = rooms.slice();
    if (search.trim()) {
      const q = search.toLowerCase();
      out = out.filter((r) => {
        const num = String(r.room_number || r.number || "").toLowerCase();
        const cat = String(
          r.room_category_details?.category_name || r.room_category_name || r.type || ""
        ).toLowerCase();
        const stat = String(r.status || "").toLowerCase();
        const rem = String(r.remarks || r.notes || "").toLowerCase();
        return num.includes(q) || cat.includes(q) || stat.includes(q) || rem.includes(q);
      });
    }
    if (statusFilter !== "any") {
      out = out.filter(
        (r) => String(r.status || "").toUpperCase() === statusFilter.toUpperCase()
      );
    }
    if (floorFilter !== "any") {
      out = out.filter((r) => String(r.floor || "") === String(floorFilter));
    }
    return out;
  };

  const filtered = applyFilters();
  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedRooms = filtered.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("any");
    setFloorFilter("any");
    setCurrentPage(1);
  };

  const getAmenitiesList = (roomObj) => {
    if (!roomObj) return [];
    const cat = roomObj.room_category_details || {};
    let raw = cat.category_amenities || roomObj.amenities || [];
    if (Array.isArray(raw)) return raw;
    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        return raw
          .split(",")
          .map((s) => s.trim().replace(/^['"\[\]]+|['"\[\]]+$/g, ""))
          .filter(Boolean);
      }
    }
    return [];
  };

  const [viewMode, setViewMode] = useState("card"); // 'card' or 'table'

  // Calculate overall status metrics for top status cards
  const totalRoomsCount = rooms.length;
  const availableCount = rooms.filter((r) => String(r.status || "").toUpperCase() === "AVAILABLE").length;
  const occupiedCount = rooms.filter((r) => String(r.status || "").toUpperCase() === "OCCUPIED").length;
  const reservedCount = rooms.filter((r) => String(r.status || "").toUpperCase() === "RESERVED").length;
  const cleaningCount = rooms.filter(
    (r) => ["MAINTENANCE", "OUT_OF_SERVICE"].includes(String(r.status || "").toUpperCase())
  ).length;

  return (
    <div className="page-shell rooms-page">
      <PageHeader
        title="Rooms Inventory Management"
        subtitle="View live room allocations, categories, floor levels, and status."
        icon={BedDouble}
      />

      {/* TOP ROOM STATUS SUMMARY CARDS */}
      <div className="rooms-summary-cards-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginBottom: "20px" }}>
        <div className="summary-status-card" style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderLeft: "5px solid #16a34a", borderRadius: "14px", padding: "16px 20px", boxShadow: "0 4px 15px rgba(0,0,0,0.03)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <span style={{ fontSize: "11px", color: "#64748b", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px" }}>Available Rooms</span>
            <h2 style={{ margin: "4px 0 0 0", fontSize: "24px", fontWeight: "800", color: "#0f172a" }}>{availableCount} <small style={{ fontSize: "13px", color: "#64748b", fontWeight: "600" }}>/ {totalRoomsCount}</small></h2>
            <span style={{ fontSize: "11.5px", color: "#16a34a", fontWeight: "600" }}>Ready for Check-In</span>
          </div>
          <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "#f0fdf4", color: "#16a34a", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CheckCircle2 size={24} />
          </div>
        </div>

        <div className="summary-status-card" style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderLeft: "5px solid #dc2626", borderRadius: "14px", padding: "16px 20px", boxShadow: "0 4px 15px rgba(0,0,0,0.03)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <span style={{ fontSize: "11px", color: "#64748b", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px" }}>Occupied Rooms</span>
            <h2 style={{ margin: "4px 0 0 0", fontSize: "24px", fontWeight: "800", color: "#0f172a" }}>{occupiedCount} <small style={{ fontSize: "13px", color: "#64748b", fontWeight: "600" }}>/ {totalRoomsCount}</small></h2>
            <span style={{ fontSize: "11.5px", color: "#dc2626", fontWeight: "600" }}>Guests Checked-In</span>
          </div>
          <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "#fef2f2", color: "#dc2626", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <BedDouble size={24} />
          </div>
        </div>

        <div className="summary-status-card" style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderLeft: "5px solid #d97706", borderRadius: "14px", padding: "16px 20px", boxShadow: "0 4px 15px rgba(0,0,0,0.03)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <span style={{ fontSize: "11px", color: "#64748b", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px" }}>Reserved Rooms</span>
            <h2 style={{ margin: "4px 0 0 0", fontSize: "24px", fontWeight: "800", color: "#0f172a" }}>{reservedCount} <small style={{ fontSize: "13px", color: "#64748b", fontWeight: "600" }}>/ {totalRoomsCount}</small></h2>
            <span style={{ fontSize: "11.5px", color: "#d97706", fontWeight: "600" }}>Upcoming Bookings</span>
          </div>
          <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "#fffbeb", color: "#d97706", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Clock size={24} />
          </div>
        </div>

        <div className="summary-status-card" style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderLeft: "5px solid #ca8a04", borderRadius: "14px", padding: "16px 20px", boxShadow: "0 4px 15px rgba(0,0,0,0.03)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <span style={{ fontSize: "11px", color: "#64748b", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px" }}>Cleaning / Maintenance</span>
            <h2 style={{ margin: "4px 0 0 0", fontSize: "24px", fontWeight: "800", color: "#0f172a" }}>{cleaningCount} <small style={{ fontSize: "13px", color: "#64748b", fontWeight: "600" }}>/ {totalRoomsCount}</small></h2>
            <span style={{ fontSize: "11.5px", color: "#ca8a04", fontWeight: "600" }}>Service & Housekeeping</span>
          </div>
          <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "#fefce8", color: "#ca8a04", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Sparkles size={24} />
          </div>
        </div>
      </div>

      <div className="rooms-card">
        {/* Controls Bar: Search & Filters */}
        <div className="rooms-controls">
          <div className="search-box-wrapper">
            <Search className="search-icon" size={16} />
            <input
              className="search-input"
              type="text"
              placeholder="Search room number, category or status..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
            {search && (
              <button className="search-clear-btn" onClick={() => setSearch("")} title="Clear">
                <X size={12} />
              </button>
            )}
          </div>

          <div className="filter-group">
            <div className="filter-select-wrapper">
              <Filter className="filter-icon" size={14} />
              <select
                className="filter-select"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="any">Status: All</option>
                <option value="AVAILABLE">Available</option>
                <option value="OCCUPIED">Occupied</option>
                <option value="MAINTENANCE">Maintenance</option>
                <option value="RESERVED">Reserved</option>
              </select>
            </div>

            <div className="filter-select-wrapper">
              <Tag className="filter-icon" size={14} />
              <select
                className="filter-select"
                value={floorFilter}
                onChange={(e) => {
                  setFloorFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="any">Floor: All</option>
                {availableFloors.map((fl) => (
                  <option key={fl} value={fl}>
                    Floor {fl}
                  </option>
                ))}
              </select>
            </div>

            {/* View Mode Switcher */}
            <div className="view-mode-toggle">
              <button
                type="button"
                className={`view-mode-btn ${viewMode === "card" ? "active" : ""}`}
                onClick={() => setViewMode("card")}
                title="Card Grid View"
              >
                <Layers size={15} /> Cards
              </button>
              <button
                type="button"
                className={`view-mode-btn ${viewMode === "table" ? "active" : ""}`}
                onClick={() => setViewMode("table")}
                title="Table View"
              >
                <Building size={15} /> Table
              </button>
            </div>

            <button className="reset-filters-btn" onClick={resetFilters}>
              Reset
            </button>
          </div>
        </div>

        {/* Results Info Bar */}
        <div className="results-status-bar">
          <span className="results-count-text">
            Showing <strong>{filtered.length === 0 ? 0 : startIndex + 1} - {Math.min(startIndex + itemsPerPage, filtered.length)}</strong> of <strong>{filtered.length}</strong> Rooms
          </span>
        </div>

        {/* Data Display: Card Grid or Table */}
        {loading ? (
          <div className="rooms-loading-state">
            <p>Loading rooms from database...</p>
          </div>
        ) : error ? (
          <div className="rooms-error-state">
            <p>{error}</p>
          </div>
        ) : paginatedRooms.length === 0 ? (
          <div className="empty-state-container">
            <Layers className="empty-icon" size={32} />
            <h4>No Rooms Found</h4>
            <p>Try adjusting your search criteria or reset filters.</p>
            <button className="reset-filters-btn inline-reset" onClick={resetFilters}>
              Reset Filters
            </button>
          </div>
        ) : viewMode === "card" ? (
          <div className="rooms-cards-grid">
            {paginatedRooms.map((room) => {
              const roomNo = room.room_number || room.number || "";
              const categoryName =
                room.room_category_details?.category_name ||
                room.room_category_name ||
                room.type ||
                "Standard Room";
              const price =
                room.nightly_price ||
                room.base_nightly_rate ||
                room.basePrice ||
                0;
              const capacity = room.max_guest_capacity || room.capacity || 2;
              const floorVal = room.floor || "1";
              const statusVal = (room.status || "AVAILABLE").toLowerCase();
              const amenities = getAmenitiesList(room);

              return (
                <div key={room.id || roomNo} className={`room-details-card ${statusVal}`}>
                  {/* Top Bar */}
                  <div className="room-card-header">
                    <div className="room-card-title-group">
                      <span className="room-number-badge">R-{roomNo}</span>
                      <span className="room-card-floor">Floor {floorVal}</span>
                    </div>
                    <StatusBadge
                      status={statusVal}
                      tone={
                        statusVal === "available"
                          ? "ok"
                          : statusVal === "occupied"
                            ? "danger"
                            : "warn"
                      }
                    />
                  </div>

                  {/* Body Content */}
                  <div className="room-card-body">
                    <h3 className="room-card-category">{categoryName}</h3>
                    
                    <div className="room-card-specs">
                      <span className="spec-pill">
                        <Users size={14} /> {capacity} Guests
                      </span>
                      <span className="spec-price">
                        ₹{Number(price).toLocaleString("en-IN")} <small>/ night</small>
                      </span>
                    </div>

                    {amenities.length > 0 && (
                      <div className="room-card-amenities">
                        {amenities.slice(0, 3).map((amt, i) => (
                          <span key={i} className="mini-amenity-chip">
                            <Sparkles size={11} /> {amt}
                          </span>
                        ))}
                        {amenities.length > 3 && (
                          <span className="mini-amenity-more">+{amenities.length - 3} more</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Footer / Actions */}
                  <div className="room-card-footer">
                    <button
                      type="button"
                      className="btn-card-details"
                      onClick={() => fetchRoomDetails(room.id)}
                      disabled={loadingDetailsFor === room.id}
                    >
                      {loadingDetailsFor === room.id ? (
                        "Loading..."
                      ) : (
                        <>
                          <Eye size={14} /> Show Full Details
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Table View */
          <div className="table-wrap">
            <table className="rooms-table">
              <thead>
                <tr>
                  <th className="col-room">ROOM #</th>
                  <th className="col-type">CATEGORY / TYPE</th>
                  <th className="col-floor">FLOOR</th>
                  <th className="col-capacity">CAPACITY</th>
                  <th className="col-price">NIGHTLY PRICE</th>
                  <th className="col-status">STATUS</th>
                  <th className="col-action text-right">ACTION</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRooms.map((room) => {
                  const roomNo = room.room_number || room.number || "";
                  const categoryName =
                    room.room_category_details?.category_name ||
                    room.room_category_name ||
                    room.type ||
                    "Standard Room";
                  const price =
                    room.nightly_price ||
                    room.base_nightly_rate ||
                    room.basePrice ||
                    0;
                  const capacity = room.max_guest_capacity || room.capacity || 2;
                  const floorVal = room.floor || "1";
                  const statusVal = (room.status || "AVAILABLE").toLowerCase();

                  return (
                    <tr key={room.id || roomNo}>
                      <td className="col-room">
                        <span className="room-number-tag">R-{roomNo}</span>
                      </td>

                      <td className="col-type">
                        <strong className="room-type-text">{categoryName}</strong>
                      </td>

                      <td className="col-floor">
                        <span className="floor-badge">Floor {floorVal}</span>
                      </td>

                      <td className="col-capacity">
                        <span className="capacity-badge">
                          <Users size={13} />
                          {capacity} Guests
                        </span>
                      </td>

                      <td className="col-price">
                        <span className="price-text-badge">
                          ₹{Number(price).toLocaleString("en-IN")}
                        </span>
                      </td>

                      <td className="col-status">
                        <StatusBadge
                          status={statusVal}
                          tone={
                            statusVal === "available"
                              ? "ok"
                              : statusVal === "occupied"
                                ? "danger"
                                : "warn"
                          }
                        />
                      </td>

                      <td className="col-action text-right">
                        <button
                          type="button"
                          className="btn-view-details"
                          onClick={() => fetchRoomDetails(room.id)}
                          disabled={loadingDetailsFor === room.id}
                        >
                          {loadingDetailsFor === room.id ? (
                            "Loading..."
                          ) : (
                            <>
                              <Eye size={14} /> View
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Section */}
        <div className="pagination-bar">
          <button
            type="button"
            className="pagination-btn"
            disabled={currentPage === 1}
            onClick={() => handlePageChange(currentPage - 1)}
          >
            <ChevronLeft size={16} /> Previous
          </button>

          <span className="pagination-info">
            Section <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({itemsPerPage} Rooms / Section)
          </span>

          <button
            type="button"
            className="pagination-btn"
            disabled={currentPage === totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
          >
            Next <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* VIEW ROOM DETAILS MODAL */}
      <Modal
        open={Boolean(selectedRoom)}
        title="Room Details Information"
        onClose={() => setSelectedRoom(null)}
      >
        {selectedRoom && (
          <div className="category-details-card">
            {/* Header Section */}
            <div className="details-header-tag">
              <div className="details-header-left">
                <div className="category-modal-icon">
                  <BedDouble size={22} />
                </div>
                <div>
                  <h3>Room {selectedRoom.room_number || selectedRoom.number}</h3>
                  <span className="category-subtitle">
                    {selectedRoom.room_category_details?.category_name ||
                      selectedRoom.type ||
                      "Room Category"}
                  </span>
                </div>
              </div>
              <div className="details-header-badges">
                {selectedRoom.room_category_details?.category_code && (
                  <span className="category-code-badge lg">
                    {selectedRoom.room_category_details.category_code}
                  </span>
                )}
                <span className="status-live-pill">
                  <span className="pulse-dot"></span>{" "}
                  {(selectedRoom.status || "AVAILABLE").toUpperCase()}
                </span>
              </div>
            </div>

            {/* Key Metrics Grid */}
            <div className="details-grid">
              <div className="details-item">
                <span className="details-label">Nightly Rate</span>
                <span className="details-value price">
                  ₹{Number(
                    selectedRoom.nightly_price ||
                    selectedRoom.base_nightly_rate ||
                    selectedRoom.basePrice ||
                    0
                  ).toLocaleString("en-IN")}
                  <span className="per-night-label">/ night</span>
                </span>
              </div>

              <div className="details-item">
                <span className="details-label">Floor Location</span>
                <span className="details-value">
                  Floor {selectedRoom.floor || "1"}
                </span>
              </div>

              <div className="details-item">
                <span className="details-label">Max Guest Capacity</span>
                <span className="details-value">
                  <Users size={15} className="details-item-icon" />
                  {selectedRoom.max_guest_capacity || selectedRoom.capacity || 2} Guests
                </span>
              </div>

              {selectedRoom.hotel_details && (
                <div className="details-item">
                  <span className="details-label">Property</span>
                  <span className="details-value">
                    <Building size={15} className="details-item-icon" />
                    {selectedRoom.hotel_details.hotel_name}
                  </span>
                </div>
              )}
            </div>

            {/* Included Category Amenities */}
            {getAmenitiesList(selectedRoom).length > 0 && (
              <div className="details-amenities-box">
                <span className="details-section-title">
                  <Sparkles size={14} /> Included Room Amenities
                </span>
                <div className="amenities-chips-grid">
                  {getAmenitiesList(selectedRoom).map((amenity, idx) => (
                    <div key={idx} className="amenity-chip">
                      <CheckCircle2 size={13} className="chip-icon" />
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Metadata Footer */}
            {selectedRoom.created_at && (
              <div className="details-footer-meta">
                <Clock size={13} />
                <span>
                  Registered on: {new Date(selectedRoom.created_at).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
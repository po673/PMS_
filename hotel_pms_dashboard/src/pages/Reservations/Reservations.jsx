import { useState, useEffect } from "react";
import { Plus, Search, Eye, Edit3, Trash2, Calendar, User, Phone, Mail, FileText, CreditCard, Shield, RefreshCw, AlertTriangle, Building2 } from "lucide-react";
import Modal from "../../components/Modal/Modal";
import NewReservation from "./NewReservation";
import { reservations as initialReservations } from "../../data/reservations";
import "./Reservations.css";

const defaultForm = {
  id: "",
  rawId: null,
  guestName: "",
  phone: "",
  email: "",
  dob: "",
  gender: "Female",
  address: "",
  city: "",
  state: "",
  country: "India",
  pincode: "",
  identityType: "Aadhaar Card",
  identityNumber: "",
  nationality: "Indian",
  specialRequest: "",
  roomCategoryId: "",
  roomType: "Deluxe AC",
  roomId: "",
  roomNumber: "101",
  adults: 2,
  children: 0,
  checkInDate: "",
  checkInTime: "12:00 PM",
  checkOutDate: "",
  checkOutTime: "11:00 AM",
  nights: 1,
  roomPrice: 5000,
  gstPercent: 12,
  discount: 0,
  status: "Confirmed",
  amountStatus: "Paid",
  payment: "UPI",
  upiId: "",
};

export default function Reservations({ reservationsList, setReservationsList }) {
  const [list, setList] = useState([]);
  const [categories, setCategories] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [customDate, setCustomDate] = useState("");
  const [roomTypeFilter, setRoomTypeFilter] = useState("all");

  // Page View state for New Reservation page navigation
  const [viewMode, setViewMode] = useState("list"); // "list" | "new"

  // Modal controls
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [selectedRes, setSelectedRes] = useState(null);
  const [resToDelete, setResToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [formData, setFormData] = useState(defaultForm);

  // Fetch API data on mount
  const fetchAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [resRes, catRes, roomRes] = await Promise.all([
        fetch("http://127.0.0.1:8000/api/reservations/"),
        fetch("http://127.0.0.1:8000/api/room-categories/"),
        fetch("http://127.0.0.1:8000/api/rooms/"),
      ]);

      let resData = [];
      let catData = [];
      let roomsData = [];

      if (catRes.ok) {
        catData = await catRes.json();
        setCategories(catData);
      }

      if (roomRes.ok) {
        roomsData = await roomRes.json();
        setRooms(roomsData);
      }

      if (resRes.ok) {
        resData = await resRes.json();
        if (Array.isArray(resData) && resData.length > 0) {
          const formatted = resData.map((item) => ({
            id: item.id ? `RES-${item.id}` : `RES-0`,
            rawId: item.id,
            guestName: item.full_name || "Guest",
            phone: item.mobile_number || "N/A",
            email: item.email || "N/A",
            address: item.address || "N/A",
            identityType: item.identity_proof_type || "Aadhaar Card",
            identityNumber: item.identity_number || "Verified",
            roomCategoryId: item.room_category || item.room_category_details?.id || "",
            roomType: item.room_category_details?.category_name || "Standard",
            roomId: item.room || item.room_details?.id || "",
            roomNumber: item.room_details?.room_number || "101",
            checkInDate: item.check_in_date || "",
            checkInTime: item.check_in_time || "12:00 PM",
            checkOutDate: item.check_out_date || "",
            checkOutTime: item.check_out_time || "11:00 AM",
            nights: Number(item.nights_stay) || 1,
            roomPrice: Number(item.price_per_night) || 0,
            gstPercent: Number(item.gst_tax_percent) || 12,
            discount: Number(item.discount_amount) || 0,
            totalAmount: Number(item.final_payable_amount) || 0,
            amountStatus: item.payment_status || "PENDING",
            status: item.payment_status === "PAID" ? "Confirmed" : item.payment_status || "Confirmed",
            payment: item.payment_method || "CASH",
          }));

          setList(formatted);
          if (setReservationsList) setReservationsList(formatted);
        } else {
          setList(reservationsList && reservationsList.length > 0 ? reservationsList : initialReservations);
        }
      } else {
        // Fallback to initialReservations if API response fails
        setList(reservationsList && reservationsList.length > 0 ? reservationsList : initialReservations);
      }
    } catch (err) {
      console.error("Error fetching reservation data:", err);
      setList(reservationsList && reservationsList.length > 0 ? reservationsList : initialReservations);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Filter reservations based on search, custom date, room type filter
  const filteredReservations = list.filter((item) => {
    const matchSearch =
      searchQuery === "" ||
      (item.guestName && item.guestName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.phone && item.phone.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.email && item.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.roomNumber && String(item.roomNumber).toLowerCase().includes(searchQuery.toLowerCase()));

    const matchRoomType =
      roomTypeFilter === "all" ||
      (item.roomType && item.roomType.toLowerCase().includes(roomTypeFilter.toLowerCase()));

    const matchDate = !customDate || item.checkInDate === customDate;

    return matchSearch && matchRoomType && matchDate;
  });

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      // Handle category change -> update room list options and auto-fill price
      if (name === "roomCategoryId") {
        const foundCat = categories.find((c) => String(c.id) === String(value));
        if (foundCat) {
          updated.roomType = foundCat.category_name;
          if (foundCat.base_nightly_rate) {
            updated.roomPrice = Number(foundCat.base_nightly_rate);
          }
        }
        // Filter rooms matching category
        const availableRooms = rooms.filter((r) => String(r.room_category) === String(value));
        if (availableRooms.length > 0) {
          updated.roomId = availableRooms[0].id;
          updated.roomNumber = availableRooms[0].room_number;
        } else {
          updated.roomId = "";
          updated.roomNumber = "";
        }
      }

      // Handle room ID change -> update roomNumber
      if (name === "roomId") {
        const foundRoom = rooms.find((r) => String(r.id) === String(value));
        if (foundRoom) {
          updated.roomNumber = foundRoom.room_number;
        }
      }

      return updated;
    });
  };

  // Calculated totals for edit form
  const basePrice = Number(formData.roomPrice * formData.nights);
  const calculatedGst = Math.round((basePrice * Number(formData.gstPercent || 12)) / 100);
  const totalCalculated = basePrice + calculatedGst - Number(formData.discount || 0);

  // Handle saving from NewReservation page
  const handleSaveNewReservation = () => {
    fetchAllData();
  };

  // Open Edit Modal
  const openEdit = (res) => {
    setSelectedRes(res);
    setFormData({ ...res });
    setEditModalOpen(true);
  };

  // Open Delete Confirmation Modal
  const openDelete = (res) => {
    setResToDelete(res);
    setDeleteModalOpen(true);
  };

  // Confirm Delete Handler
  const handleConfirmDelete = async () => {
    if (!resToDelete) return;
    setIsDeleting(true);
    try {
      if (resToDelete.rawId) {
        const response = await fetch(`http://127.0.0.1:8000/api/reservations/${resToDelete.rawId}/`, {
          method: "DELETE",
        });
        if (!response.ok) {
          throw new Error("Failed to delete reservation on server.");
        }
      }
      setList((prev) => prev.filter((item) => item.id !== resToDelete.id));
      setDeleteModalOpen(false);
      setResToDelete(null);
    } catch (err) {
      console.error("Delete reservation error:", err);
      alert("Error deleting reservation: " + err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  // Submit Edit Reservation
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (formData.rawId) {
      try {
        const patchData = {
          full_name: formData.guestName,
          mobile_number: formData.phone,
          email: formData.email,
          address: formData.address,
          identity_proof_type: formData.identityType,
          identity_number: formData.identityNumber,
          room_category: formData.roomCategoryId || null,
          room: formData.roomId || null,
          check_in_date: formData.checkInDate,
          check_out_date: formData.checkOutDate,
          nights_stay: Number(formData.nights),
          price_per_night: Number(formData.roomPrice),
          room_subtotal: Number(basePrice),
          gst_tax_percent: Number(formData.gstPercent),
          discount_amount: Number(formData.discount || 0),
          final_payable_amount: Number(totalCalculated),
          payment_status: formData.amountStatus,
          payment_method: formData.payment,
        };

        await fetch(`http://127.0.0.1:8000/api/reservations/${formData.rawId}/`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patchData),
        });
        fetchAllData();
      } catch (err) {
        console.error("Failed to update reservation:", err);
      }
    } else {
      setList((prev) =>
        prev.map((item) =>
          item.id === formData.id
            ? {
              ...formData,
              gstAmount: calculatedGst,
              totalAmount: totalCalculated,
            }
            : item
        )
      );
    }
    setEditModalOpen(false);
  };

  // Open View Modal
  const openView = (res) => {
    setSelectedRes(res);
    setViewModalOpen(true);
  };

  // Filter available rooms in edit form based on selected roomCategoryId
  const editAvailableRooms = rooms.filter(
    (r) => String(r.room_category) === String(formData.roomCategoryId)
  );

  // If user clicked New Reservation, navigate to full NewReservation page
  if (viewMode === "new") {
    return (
      <NewReservation
        onBack={() => {
          setViewMode("list");
          fetchAllData();
        }}
        onSave={handleSaveNewReservation}
      />
    );
  }

  return (
    <div className="page-shell reservations-page">
      {/* Top Header Bar matching screenshot */}
      <div className="reservations-header">
        <h1>Reservations</h1>
        <button
          className="btn-refresh"
          type="button"
          onClick={fetchAllData}
          title="Refresh API Data"
          style={{ display: "flex", alignItems: "center", gap: "6px", background: "none", border: "1px solid #cbd5e1", borderRadius: "6px", padding: "6px 12px", cursor: "pointer" }}
        >
          <RefreshCw size={14} className={loading ? "spin" : ""} /> Refresh Data
        </button>
      </div>

      {/* Dynamic Room Category Summary Cards Grid (Available, Occupied, Reserved, Maintenance, Cleaning) */}
      <div className="room-category-summary-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "16px", marginBottom: "20px" }}>
        {categories.length > 0 ? (
          categories.map((cat) => {
            const catRooms = rooms.filter((r) => String(r.room_category) === String(cat.id));
            const total = catRooms.length;
            const avail = catRooms.filter((r) => r.status === "AVAILABLE").length;
            const occ = catRooms.filter((r) => r.status === "OCCUPIED").length;
            const res = catRooms.filter((r) => r.status === "RESERVED").length;
            const maint = catRooms.filter((r) => r.status === "MAINTENANCE").length;
            const cleaning = catRooms.filter((r) => r.status === "OUT_OF_SERVICE").length;

            return (
              <div
                key={cat.id}
                className="summary-card-item"
                style={{
                  background: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderTop: "4px solid #4f46e5",
                  borderRadius: "14px",
                  padding: "14px 16px",
                  boxShadow: "0 4px 15px rgba(0, 0, 0, 0.03)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                  <h5 style={{ margin: 0, fontSize: "12px", color: "#475569", fontWeight: "700", textTransform: "uppercase" }}>
                    {cat.category_name}
                  </h5>
                  <Building2 size={16} style={{ color: "#4338ca" }} />
                </div>
                <div style={{ marginBottom: "6px" }}>
                  <h2 style={{ margin: 0, fontSize: "20px", fontWeight: "800", color: "#0f172a" }}>
                    {occ} / {total}
                  </h2>
                  <span style={{ fontSize: "11px", color: "#64748b" }}>Registered: {total}</span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", fontSize: "10px", fontWeight: "700", marginTop: "4px" }}>
                  <span style={{ background: "#dcfce7", color: "#15803d", padding: "2px 5px", borderRadius: "5px" }}>{avail} Avail</span>
                  <span style={{ background: "#fee2e2", color: "#b91c1c", padding: "2px 5px", borderRadius: "5px" }}>{occ} Occ</span>
                  <span style={{ background: "#fef3c7", color: "#b45309", padding: "2px 5px", borderRadius: "5px" }}>{res} Res</span>
                  <span style={{ background: "#ffedd5", color: "#c2410c", padding: "2px 5px", borderRadius: "5px" }}>{maint} Maint</span>
                  <span style={{ background: "#f1f5f9", color: "#475569", padding: "2px 5px", borderRadius: "5px" }}>{cleaning} Cleaning</span>
                </div>
              </div>
            );
          })
        ) : (
          <div style={{ background: "#ffffff", padding: "14px 18px", borderRadius: "12px", border: "1px solid #e2e8f0", gridColumn: "1 / -1", color: "#64748b", fontSize: "13px" }}>
            Total Registered Rooms: {rooms.length} &bull; Loading room category cards...
          </div>
        )}
      </div>


      {error && <div className="error-banner" style={{ background: "#fef2f2", color: "#b91c1c", padding: "10px 14px", borderRadius: "6px", marginBottom: "12px" }}>{error}</div>}

      {/* Top Filter & Toolbar Bar */}
      <div className="reservations-toolbar-container">
        <div className="reservations-toolbar-left">
          {/* Date Picker Input */}
          <div className="toolbar-input-box toolbar-date-box">
            <Calendar size={16} className="toolbar-icon" />
            <input
              type="date"
              value={customDate}
              onChange={(e) => setCustomDate(e.target.value)}
              title="Filter by Check-In Date"
            />
            {customDate && (
              <button
                type="button"
                className="clear-date-btn"
                onClick={() => setCustomDate("")}
                title="Show All Dates"
              >
                &times;
              </button>
            )}
          </div>

          {/* Room Category Dropdown (Fetched dynamically from API) */}
          <div className="toolbar-input-box toolbar-select-box">
            <span className="dot-indicator">&bull;</span>
            <select
              value={roomTypeFilter}
              onChange={(e) => setRoomTypeFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.category_name.toLowerCase()}>
                  {cat.category_name}
                </option>
              ))}
              {categories.length === 0 && (
                <>
                  <option value="standard">Standard</option>
                  <option value="deluxe">Deluxe AC</option>
                  <option value="double">Double Room</option>
                </>
              )}
            </select>
          </div>

          {/* Search Box */}
          <div className="toolbar-input-box toolbar-search-box">
            <Search size={16} className="toolbar-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Name or Mobile or Room"
            />
          </div>
        </div>

        {/* New Reservation Button: Navigates to dedicated page */}
        <button
          className="btn-new-reservation"
          type="button"
          onClick={() => setViewMode("new")}
        >
          <Plus size={16} /> New Reservation
        </button>
      </div>

      {/* Main Table */}
      <div className="reservations-table-card">
        <div className="table-wrap">
          <table className="hotel-table">
            <thead>
              <tr>
                <th style={{ width: "80px" }}>ROOM #</th>
                <th>GUEST</th>
                <th>CHECK IN</th>
                <th>CHECK OUT</th>
                <th style={{ textAlign: "center" }}>ROOM CATEGORY</th>
                <th style={{ textAlign: "right" }}>AMOUNT</th>
                <th>STATUS</th>
                <th style={{ textAlign: "center" }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="no-data-cell" style={{ textAlign: "center", padding: "24px" }}>
                    Loading reservations from API...
                  </td>
                </tr>
              ) : filteredReservations.length > 0 ? (
                filteredReservations.map((item, index) => (
                  <tr key={item.id || index}>
                    {/* Room Number */}
                    <td className="col-index">
                      <strong>{item.roomNumber ? `Room ${item.roomNumber}` : `#${index + 1}`}</strong>
                    </td>

                    {/* GUEST Name & Mobile */}
                    <td>
                      <div className="guest-cell">
                        <span className="guest-title">{item.guestName}</span>
                        <span className="guest-phone">{item.phone}</span>
                      </div>
                    </td>

                    {/* CHECK IN Date & Time */}
                    <td>
                      <div className="check-time-cell">
                        <span>{item.checkInDate || "N/A"}, {item.checkInTime || "12:00 PM"}</span>
                      </div>
                    </td>

                    {/* CHECK OUT Date & Time */}
                    <td>
                      <div className="check-time-cell">
                        <span>{item.checkOutDate || "N/A"}, {item.checkOutTime || "11:00 AM"}</span>
                      </div>
                    </td>

                    {/* ROOM CATEGORY */}
                    <td style={{ textAlign: "center" }}>
                      <span className="rooms-count-text">{item.roomType || "Standard"}</span>
                    </td>

                    {/* AMOUNT */}
                    <td style={{ textAlign: "right" }}>
                      <span className="amount-text">
                        ₹{Number(item.totalAmount || 0).toLocaleString("en-IN")}
                      </span>
                    </td>

                    {/* STATUS */}
                    <td>
                      <span className={`status-pill status-pill--${item.amountStatus?.toLowerCase().replace(/\s+/g, '-') || 'confirmed'}`}>
                        <span className="status-dot"></span>
                        {item.amountStatus || "Confirmed"}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td style={{ textAlign: "center" }}>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="action-icon-btn"
                          title="View Guest Details"
                          onClick={() => openView(item)}
                        >
                          <Eye size={17} />
                        </button>
                        <button
                          type="button"
                          className="action-icon-btn"
                          title="Edit Reservation"
                          onClick={() => openEdit(item)}
                        >
                          <Edit3 size={17} />
                        </button>
                        <button
                          type="button"
                          className="action-icon-btn action-icon-btn--delete"
                          title="Delete Reservation"
                          onClick={() => openDelete(item)}
                          style={{ color: "#ef4444" }}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="no-data-cell">
                    No reservations found matching your filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        open={deleteModalOpen}
        title="Delete Reservation"
        onClose={() => setDeleteModalOpen(false)}
      >
        <div style={{ padding: "12px 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px", color: "#dc2626" }}>
            <AlertTriangle size={28} />
            <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 600 }}>Confirm Deletion</h3>
          </div>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "12px", lineHeight: "1.5" }}>
            Are you sure you want to delete the reservation for <strong>{resToDelete?.guestName}</strong> ({resToDelete?.id})?
          </p>
          <p style={{ fontSize: "13px", color: "#64748b", marginBottom: "24px" }}>
            This will permanently remove the reservation record from the system.
          </p>
          <div className="form-actions" style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>
            <button
              type="button"
              className="button button--ghost"
              onClick={() => setDeleteModalOpen(false)}
              disabled={isDeleting}
              style={{ border: "1px solid #cbd5e1", padding: "8px 16px", borderRadius: "6px", cursor: "pointer", background: "#fff" }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="button"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              style={{ backgroundColor: "#dc2626", color: "#ffffff", border: "none", borderRadius: "6px", padding: "8px 16px", cursor: "pointer", fontWeight: 600 }}
            >
              {isDeleting ? "Deleting..." : "Delete Reservation"}
            </button>
          </div>
        </div>
      </Modal>


      {/* VIEW GUEST DETAILS MODAL */}
      {selectedRes && (
        <Modal
          open={viewModalOpen}
          title={`Guest Details (${selectedRes.id})`}
          onClose={() => setViewModalOpen(false)}
        >
          <div className="view-details-content">
            <div className="details-section">
              <div className="section-title">
                <User size={18} /> <span>1. Guest Profile Details</span>
              </div>
              <div className="details-grid-aligned">
                <div className="detail-item">
                  <span className="label"><User size={14} /> Full Name:</span>
                  <span className="value font-highlight">{selectedRes.guestName}</span>
                </div>
                <div className="detail-item">
                  <span className="label"><Phone size={14} /> Mobile Phone:</span>
                  <span className="value">{selectedRes.phone}</span>
                </div>
                <div className="detail-item">
                  <span className="label"><Mail size={14} /> Email Address:</span>
                  <span className="value">{selectedRes.email || "N/A"}</span>
                </div>
                <div className="detail-item">
                  <span className="label"><Shield size={14} /> Identity Proof:</span>
                  <span className="value">{selectedRes.identityType} ({selectedRes.identityNumber || "N/A"})</span>
                </div>
                <div className="detail-item detail-item--full">
                  <span className="label"><FileText size={14} /> Address:</span>
                  <span className="value">{selectedRes.address || "N/A"}</span>
                </div>
              </div>
            </div>

            <div className="details-section">
              <div className="section-title">
                <Calendar size={18} /> <span>2. Room & Schedule Timeline</span>
              </div>
              <div className="details-grid-aligned">
                <div className="detail-item">
                  <span className="label">Room Category:</span>
                  <span className="value">{selectedRes.roomType}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Room Number:</span>
                  <span className="value">Room {selectedRes.roomNumber}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Check-In Date/Time:</span>
                  <span className="value">{selectedRes.checkInDate} at {selectedRes.checkInTime || "12:00 PM"}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Check-Out Date/Time:</span>
                  <span className="value">{selectedRes.checkOutDate} at {selectedRes.checkOutTime || "11:00 AM"}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Nights Stayed:</span>
                  <span className="value">{selectedRes.nights || 1} Night(s)</span>
                </div>
              </div>
            </div>

            <div className="details-section">
              <div className="section-title">
                <CreditCard size={18} /> <span>3. Billing & Payment Summary</span>
              </div>
              <div className="details-grid-aligned">
                <div className="detail-item">
                  <span className="label">Payment Status:</span>
                  <span className={`status-pill status-pill--${selectedRes.amountStatus?.toLowerCase() || 'paid'}`}>
                    <span className="status-dot"></span> {selectedRes.amountStatus || "Paid"}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="label">Payment Method:</span>
                  <span className="value">{selectedRes.payment} {selectedRes.upiId ? `(${selectedRes.upiId})` : ''}</span>
                </div>
                <div className="detail-item detail-item--full">
                  <span className="label">Grand Total Paid:</span>
                  <span className="value price-tag">₹{Number(selectedRes.totalAmount).toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn-modal-action btn-modal-edit"
                onClick={() => {
                  setViewModalOpen(false);
                  openEdit(selectedRes);
                }}
              >
                <Edit3 size={15} /> Edit Reservation
              </button>
              <button type="button" className="btn-modal-action btn-modal-close" onClick={() => setViewModalOpen(false)}>
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* EDIT RESERVATION MODAL */}
      <Modal
        open={editModalOpen}
        title={`Edit Reservation (${formData.id})`}
        onClose={() => setEditModalOpen(false)}
      >
        <form className="form-grid" onSubmit={handleEditSubmit}>
          <section className="panel">
            <h4>1. Guest Details</h4>
            <div className="form-grid__two">
              <label className="field">
                <span>Guest Full Name *</span>
                <input name="guestName" value={formData.guestName} onChange={handleFormChange} required />
              </label>
              <label className="field">
                <span>Phone Number *</span>
                <input name="phone" value={formData.phone} onChange={handleFormChange} required />
              </label>
              <label className="field">
                <span>Email Address</span>
                <input type="email" name="email" value={formData.email} onChange={handleFormChange} />
              </label>
              <label className="field">
                <span>Identity Type</span>
                <select name="identityType" value={formData.identityType} onChange={handleFormChange}>
                  <option value="AADHAR">Aadhaar Card</option>
                  <option value="PASSPORT">Passport</option>
                  <option value="DRIVING_LICENSE">Driving License</option>
                  <option value="VOTER_ID">Voter ID</option>
                </select>
              </label>
              <label className="field">
                <span>Identity Number</span>
                <input name="identityNumber" value={formData.identityNumber} onChange={handleFormChange} />
              </label>
              <label className="field">
                <span>Address</span>
                <input name="address" value={formData.address} onChange={handleFormChange} />
              </label>
            </div>
          </section>

          <section className="panel">
            <h4>2. Room Category & Room Number Select</h4>
            <div className="form-grid__two">
              {/* Dynamic Room Category Select */}
              <label className="field">
                <span>Room Category *</span>
                <select name="roomCategoryId" value={formData.roomCategoryId} onChange={handleFormChange}>
                  <option value="">-- Select Room Category --</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.category_name} (₹{cat.base_nightly_rate}/night)
                    </option>
                  ))}
                  {categories.length === 0 && (
                    <>
                      <option value="Standard">Standard Rooms</option>
                      <option value="Deluxe AC">Deluxe AC Rooms</option>
                      <option value="Double Room">Double Rooms</option>
                    </>
                  )}
                </select>
              </label>

              {/* Dynamic Room Number Select based on selected Category */}
              <label className="field">
                <span>Room Number Select *</span>
                <select name="roomId" value={formData.roomId} onChange={handleFormChange}>
                  <option value="">-- Select Room Number --</option>
                  {editAvailableRooms.map((rm) => (
                    <option key={rm.id} value={rm.id}>
                      Room {rm.room_number} ({rm.status})
                    </option>
                  ))}
                  {editAvailableRooms.length === 0 && rooms.length > 0 && (
                    <option value="">No rooms available in this category</option>
                  )}
                  {rooms.length === 0 && (
                    <option value={formData.roomNumber}>Room {formData.roomNumber}</option>
                  )}
                </select>
              </label>

              <label className="field">
                <span>Check-In Date</span>
                <input type="date" name="checkInDate" value={formData.checkInDate} onChange={handleFormChange} required />
              </label>
              <label className="field">
                <span>Check-In Time</span>
                <input type="text" name="checkInTime" value={formData.checkInTime} onChange={handleFormChange} />
              </label>
              <label className="field">
                <span>Check-Out Date</span>
                <input type="date" name="checkOutDate" value={formData.checkOutDate} onChange={handleFormChange} required />
              </label>
              <label className="field">
                <span>Check-Out Time</span>
                <input type="text" name="checkOutTime" value={formData.checkOutTime} onChange={handleFormChange} />
              </label>
              <label className="field">
                <span>Nights Count</span>
                <input type="number" name="nights" value={formData.nights} onChange={handleFormChange} min="1" />
              </label>
              <label className="field">
                <span>Room Rate (Per Night ₹)</span>
                <input type="number" name="roomPrice" value={formData.roomPrice} onChange={handleFormChange} />
              </label>
            </div>
          </section>

          <section className="panel panel--billing">
            <h4>3. Payment, GST & Billing Details</h4>
            <div className="billing-card">
              <p>Base Amount: ₹{basePrice.toLocaleString("en-IN")}</p>
              <p>GST ({formData.gstPercent || 12}%): +₹{calculatedGst.toLocaleString("en-IN")}</p>
              <p>Discount: -₹{Number(formData.discount || 0).toLocaleString("en-IN")}</p>
              <p className="billing-card__total">
                Final Bill Amount: ₹{totalCalculated.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="form-grid__two">
              <label className="field">
                <span>GST Tax Rate (%)</span>
                <select name="gstPercent" value={formData.gstPercent} onChange={handleFormChange}>
                  <option value={12}>12% GST</option>
                  <option value={18}>18% GST</option>
                  <option value={5}>5% GST</option>
                  <option value={0}>0% Exemption</option>
                </select>
              </label>
              <label className="field">
                <span>Discount (₹)</span>
                <input type="number" name="discount" value={formData.discount} onChange={handleFormChange} />
              </label>
              <label className="field">
                <span>Payment Status</span>
                <select name="amountStatus" value={formData.amountStatus} onChange={handleFormChange}>
                  <option value="PAID">Paid</option>
                  <option value="PENDING">Pending</option>
                  <option value="PARTIAL">Partial</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </label>
              <label className="field">
                <span>Payment Method</span>
                <select name="payment" value={formData.payment} onChange={handleFormChange}>
                  <option value="UPI">UPI Payment</option>
                  <option value="CARD">Credit/Debit Card</option>
                  <option value="CASH">Cash</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                </select>
              </label>
              {formData.payment === "UPI" && (
                <label className="field field--full">
                  <span>UPI ID / Reference Number</span>
                  <input name="upiId" value={formData.upiId} onChange={handleFormChange} placeholder="e.g. mobile@upi or okaxis" />
                </label>
              )}
            </div>
          </section>

          <div className="form-actions">
            <button
              className="button button--ghost"
              type="button"
              onClick={() => setEditModalOpen(false)}
            >
              Cancel
            </button>
            <button className="button button--primary" type="submit">
              Update Reservation
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}


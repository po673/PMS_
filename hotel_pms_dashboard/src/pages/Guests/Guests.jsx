import { useState, useEffect } from "react";
import { Users, Search, Calendar, Eye, MapPin, Mail, Phone, Shield } from "lucide-react";
import PageHeader from "../../components/PageHeader/PageHeader";
import Modal from "../../components/Modal/Modal";
import StatusBadge from "../../components/StatusBadge/StatusBadge";
import { reservations as seedReservations } from "../../data/reservations";
import "./Guests.css";

const formatStayRange = (dateStr1, timeStr1, dateStr2, timeStr2) => {
  const formatDate = (str) => {
    if (!str) return "";
    try {
      const d = new Date(str);
      return d.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
    } catch {
      return str;
    }
  };

  const d1 = formatDate(dateStr1) || dateStr1;
  const d2 = formatDate(dateStr2) || dateStr2;
  const t1 = timeStr1 || "12:00 PM";
  const t2 = timeStr2 || "11:00 AM";

  return `${d1} ${t1} to ${d2} ${t2}`;
};

export default function Guests({ reservationsList }) {
  const [persistentGuests, setPersistentGuests] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState(null);

  // Load & aggregate persistent guests so deleting a reservation NEVER deletes the guest profile record!
  useEffect(() => {
    const fetchAndAggregateGuests = async () => {
      let currentRes = [];

      try {
        const res = await fetch("http://127.0.0.1:8000/api/reservations/");
        if (res.ok) {
          const apiData = await res.json();
          currentRes = apiData.map((item) => ({
            id: item.id ? `GST-${item.id}` : `GST-0`,
            guestName: item.full_name || "Guest",
            phone: item.mobile_number || "N/A",
            email: item.email || "N/A",
            address: item.address || "N/A",
            identityType: item.identity_proof_type || "Aadhaar Card",
            identityNumber: item.identity_number || "Verified",
            roomType: item.room_category_details?.category_name || "Standard",
            roomNumber: item.room_details?.room_number || "101",
            checkInDate: item.check_in_date || "",
            checkInTime: item.check_in_time || "12:00 PM",
            checkOutDate: item.check_out_date || "",
            checkOutTime: item.check_out_time || "11:00 AM",
            nights: Number(item.nights_stay) || 1,
            totalAmount: Number(item.final_payable_amount) || 0,
            status: item.payment_status === "PAID" ? "Confirmed" : item.payment_status || "Confirmed",
            payment: item.payment_method || "CASH",
          }));
        }
      } catch (e) {
        console.error("API Guest Fetch Error:", e);
      }

      // Merge prop items and seed items
      const propItems = (reservationsList || []).map((item) => ({
        id: item.id || `GST-${Math.random()}`,
        guestName: item.guestName || item.full_name || "Guest",
        phone: item.phone || item.mobile_number || "N/A",
        email: item.email || "N/A",
        address: item.address || "N/A",
        identityType: item.identityType || "Aadhaar Card",
        identityNumber: item.identityNumber || "Verified",
        roomType: item.roomType || "Standard",
        roomNumber: item.roomNumber || "101",
        checkInDate: item.checkInDate || "",
        checkInTime: item.checkInTime || "12:00 PM",
        checkOutDate: item.checkOutDate || "",
        checkOutTime: item.checkOutTime || "11:00 AM",
        nights: Number(item.nights) || 1,
        totalAmount: Number(item.totalAmount) || 0,
        status: item.status || "Confirmed",
        payment: item.payment || "CASH",
      }));

      const seedItems = seedReservations.map((item) => ({
        id: item.id,
        guestName: item.guestName,
        phone: item.phone,
        email: item.email || "N/A",
        address: item.address || "N/A",
        identityType: item.identityType || "Aadhaar Card",
        identityNumber: item.identityNumber || "Verified",
        roomType: item.roomType || "Standard",
        roomNumber: item.roomNumber || "101",
        checkInDate: item.checkInDate || "",
        checkInTime: item.checkInTime || "12:00 PM",
        checkOutDate: item.checkOutDate || "",
        checkOutTime: item.checkOutTime || "11:00 AM",
        nights: Number(item.nights) || 1,
        totalAmount: Number(item.totalAmount) || 0,
        status: item.status || "Confirmed",
        payment: item.payment || "CASH",
      }));

      // Retrieve existing saved guests from localStorage so deleted reservation guests are NEVER lost!
      let savedStoredGuests = [];
      try {
        const storedJson = localStorage.getItem("PMS_PERMANENT_GUEST_DIRECTORY");
        if (storedJson) {
          savedStoredGuests = JSON.parse(storedJson);
        }
      } catch (e) {
        console.error("Localstorage guest read error:", e);
      }

      // Build permanent guest list preserving historical records
      const guestMap = new Map();

      // 1. Add previously stored guests first
      savedStoredGuests.forEach((g) => {
        const key = `${g.guestName?.toLowerCase()}_${g.phone}`;
        guestMap.set(key, g);
      });

      // 2. Add current active reservations from API & local states
      const allCurrent = [...currentRes, ...propItems, ...seedItems];
      allCurrent.forEach((g) => {
        const key = `${g.guestName?.toLowerCase()}_${g.phone}`;
        if (!guestMap.has(key)) {
          guestMap.set(key, g);
        } else {
          // Update details while keeping record
          guestMap.set(key, { ...guestMap.get(key), ...g });
        }
      });

      const permanentList = Array.from(guestMap.values());
      setPersistentGuests(permanentList);

      // Persist permanently in localStorage
      try {
        localStorage.setItem("PMS_PERMANENT_GUEST_DIRECTORY", JSON.stringify(permanentList));
      } catch (e) {
        console.error("Localstorage guest save error:", e);
      }
    };

    fetchAndAggregateGuests();
  }, [reservationsList]);

  // Filter guests
  const filteredGuests = persistentGuests.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      q === "" ||
      (item.guestName && item.guestName.toLowerCase().includes(q)) ||
      (item.roomNumber && String(item.roomNumber).toLowerCase().includes(q)) ||
      (item.phone && item.phone.toLowerCase().includes(q)) ||
      (item.email && item.email.toLowerCase().includes(q)) ||
      (item.address && item.address.toLowerCase().includes(q));

    const matchDate = !dateFilter || item.checkInDate === dateFilter;

    const matchStatus =
      statusFilter === "all" ||
      (item.status && item.status.toLowerCase().replace(/\s+/g, "") === statusFilter.toLowerCase().replace(/\s+/g, ""));

    return matchSearch && matchDate && matchStatus;
  });

  const openGuestDetails = (guest) => {
    setSelectedGuest(guest);
    setViewModalOpen(true);
  };

  return (
    <div className="page-shell guests-page">
      <PageHeader
        title="Guest Profiles & Directory (View Only)"
        subtitle="Permanent guest directory record. Deleting reservations does not delete guest profiles."
        icon={Users}
      />

      {/* Search & Filter Toolbar */}
      <div className="card card--surface guests-card">
        <div className="guests-toolbar">
          <div className="guests-search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Guest Name, Room Number, Mobile, Address, or Email..."
            />
          </div>

          <div className="guests-filter-group">
            <div className="guests-date-picker">
              <Calendar size={15} />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                title="Filter by Check-in Date"
              />
              {dateFilter && (
                <button type="button" className="clear-date-btn" onClick={() => setDateFilter("")}>
                  &times;
                </button>
              )}
            </div>

            <div className="guests-status-select">
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">All Statuses</option>
                <option value="confirmed">Confirmed</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>
        </div>

        {/* Guest Data Table */}
        <div className="table-wrap">
          <table className="data-table guests-table">
            <thead>
              <tr>
                <th>GUEST NAME</th>
                <th>ROOM</th>
                <th>CONTACT MOBILE</th>
                <th>ADDRESS</th>
                <th>STAY DATES & TIME</th>
                <th>STATUS</th>
                <th style={{ textAlign: "center" }}>VIEW DETAILS</th>
              </tr>
            </thead>
            <tbody>
              {filteredGuests.length > 0 ? (
                filteredGuests.map((item, index) => (
                  <tr key={item.id || index}>
                    <td>
                      <div className="guest-info-col">
                        <span className="guest-primary-name">{item.guestName}</span>
                        <span className="guest-identity-sub">{item.identityType || "Aadhaar Card"} &bull; {item.identityNumber || "Verified"}</span>
                      </div>
                    </td>
                    <td>
                      <span className="room-number-pill">Room {item.roomNumber || "101"}</span>
                    </td>
                    <td>
                      <div className="contact-col">
                        <span><Phone size={12} /> {item.phone}</span>
                        <span className="email-sub"><Mail size={12} /> {item.email || "N/A"}</span>
                      </div>
                    </td>
                    <td>
                      <span className="address-text" title={item.address}>
                        <MapPin size={12} /> {item.address || "N/A"}
                      </span>
                    </td>
                    <td>
                      <span className="stay-timeline-pill">
                        {formatStayRange(item.checkInDate, item.checkInTime, item.checkOutDate, item.checkOutTime)}
                      </span>
                    </td>
                    <td>
                      <StatusBadge
                        status={item.status}
                        tone={
                          item.status === "Confirmed" || item.status === "PAID"
                            ? "ok"
                            : item.status === "PENDING"
                              ? "warn"
                              : "neutral"
                        }
                      />
                    </td>
                    <td style={{ textAlign: "center" }}>
                      {/* VIEW ONLY ICON BUTTON */}
                      <button
                        className="action-icon-btn icon-btn--view"
                        type="button"
                        title="View Guest Details"
                        onClick={() => openGuestDetails(item)}
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-data-cell">
                    No guest profiles found matching your search or date filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIEW GUEST FULL PROFILE MODAL POPUP */}
      {selectedGuest && (
        <Modal
          open={viewModalOpen}
          title={`Guest Profile — ${selectedGuest.guestName}`}
          onClose={() => setViewModalOpen(false)}
        >
          <div className="guest-view-modal-content">
            <div className="profile-section">
              <h4><Users size={16} /> Personal Information</h4>
              <div className="profile-grid">
                <div><span>Full Name:</span> <strong>{selectedGuest.guestName}</strong></div>
                <div><span>Mobile Phone:</span> <strong>{selectedGuest.phone}</strong></div>
                <div><span>Email Address:</span> <strong>{selectedGuest.email || "N/A"}</strong></div>
                <div><span>Nationality:</span> <strong>{selectedGuest.nationality || "Indian"}</strong></div>
                <div><span>Identity Type:</span> <strong>{selectedGuest.identityType || "Aadhaar Card"}</strong></div>
                <div><span>Identity Number:</span> <strong>{selectedGuest.identityNumber || "N/A"}</strong></div>
                <div className="grid-full"><span>Full Address:</span> <strong>{selectedGuest.address || "N/A"}</strong></div>
              </div>
            </div>

            <div className="profile-section">
              <h4><Calendar size={16} /> Stay Details & Timeline</h4>
              <div className="profile-grid">
                <div><span>Assigned Room:</span> <strong>Room {selectedGuest.roomNumber} ({selectedGuest.roomType})</strong></div>
                <div className="grid-full">
                  <span>Stay Duration:</span>
                  <strong className="timeline-highlight">
                    {formatStayRange(selectedGuest.checkInDate, selectedGuest.checkInTime, selectedGuest.checkOutDate, selectedGuest.checkOutTime)}
                  </strong>
                </div>
                <div><span>Status:</span> <strong>{selectedGuest.status}</strong></div>
                <div><span>Total Amount:</span> <strong>₹{Number(selectedGuest.totalAmount || 0).toLocaleString("en-IN")} ({selectedGuest.payment})</strong></div>
              </div>
            </div>

            <div className="form-actions">
              <button className="button button--ghost" onClick={() => setViewModalOpen(false)}>Close Guest Details</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}


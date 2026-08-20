import { useState, useEffect } from "react";
import { ArrowLeft, Plus, Trash2, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import "./NewReservation.css";

const defaultGuest = {
  name: "",
  phone: "",
  email: "",
  identityType: "Aadhaar Card",
  identityNumber: "",
  address: "",
};

const defaultRoom = {
  roomCategoryId: "",
  roomType: "",
  roomId: "",
  roomNumber: "",
  checkInDate: "",
  checkInTime: "12:00 PM",
  checkOutDate: "",
  checkOutTime: "11:00 AM",
  nights: 1,
  roomPrice: 0,
};

export default function NewReservation({ onBack, onSave }) {
  const [guest, setGuest] = useState(defaultGuest);
  const [roomsList, setRoomsList] = useState([defaultRoom]);
  const [categories, setCategories] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [gstPercent, setGstPercent] = useState(12);
  const [discount, setDiscount] = useState(0);
  const [amountStatus, setAmountStatus] = useState("Paid");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [upiId, setUpiId] = useState("");
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // Fetch Categories & Rooms on Mount
  useEffect(() => {
    async function loadBackendData() {
      try {
        const [catRes, roomRes] = await Promise.all([
          fetch("http://127.0.0.1:8000/api/room-categories/"),
          fetch("http://127.0.0.1:8000/api/rooms/"),
        ]);

        let catData = [];
        let roomData = [];

        if (catRes.ok) {
          catData = await catRes.json();
          setCategories(catData);
        }

        if (roomRes.ok) {
          roomData = await roomRes.json();
          setRooms(roomData);
        }

        // Initialize default room selection if categories exist
        if (catData.length > 0) {
          const firstCat = catData[0];
          const availableRoomsForFirstCat = roomData.filter(
            (r) => String(r.room_category) === String(firstCat.id)
          );
          const firstRoom = availableRoomsForFirstCat[0];

          setRoomsList([
            {
              ...defaultRoom,
              roomCategoryId: firstCat.id,
              roomType: firstCat.category_name,
              roomId: firstRoom ? firstRoom.id : "",
              roomNumber: firstRoom ? firstRoom.room_number : "",
              roomPrice: Number(firstCat.base_nightly_rate) || 0,
            },
          ]);
        }
      } catch (err) {
        console.error("Failed to load categories/rooms:", err);
      }
    }
    loadBackendData();
  }, []);

  const handleGuestChange = (e) => {
    const { name, value } = e.target;
    setGuest((prev) => ({ ...prev, [name]: value }));
  };

  const handleRoomChange = (index, field, value) => {
    setRoomsList((prev) =>
      prev.map((r, i) => {
        if (i !== index) return r;
        const updated = { ...r, [field]: value };

        // Handle category selection change
        if (field === "roomCategoryId") {
          const foundCat = categories.find((c) => String(c.id) === String(value));
          if (foundCat) {
            updated.roomType = foundCat.category_name;
            updated.roomPrice = Number(foundCat.base_nightly_rate) || 0;
          }
          // Filter available rooms for this selected category
          const categoryRooms = rooms.filter(
            (rm) => String(rm.room_category) === String(value)
          );
          if (categoryRooms.length > 0) {
            updated.roomId = categoryRooms[0].id;
            updated.roomNumber = categoryRooms[0].room_number;
          } else {
            updated.roomId = "";
            updated.roomNumber = "";
          }
        }

        // Handle room ID selection change
        if (field === "roomId") {
          const foundRoom = rooms.find((rm) => String(rm.id) === String(value));
          if (foundRoom) {
            updated.roomNumber = foundRoom.room_number;
          }
        }

        return updated;
      })
    );
  };

  const addRoomType = () => {
    const defaultCat = categories[0] || {};
    const categoryRooms = rooms.filter(
      (rm) => String(rm.room_category) === String(defaultCat.id)
    );
    const firstRoom = categoryRooms[0];

    setRoomsList((prev) => [
      ...prev,
      {
        roomCategoryId: defaultCat.id || "",
        roomType: defaultCat.category_name || "Standard",
        roomId: firstRoom ? firstRoom.id : "",
        roomNumber: firstRoom ? firstRoom.room_number : `${101 + prev.length}`,
        checkInDate: prev[0]?.checkInDate || "",
        checkInTime: "12:00 PM",
        checkOutDate: prev[0]?.checkOutDate || "",
        checkOutTime: "11:00 AM",
        nights: prev[0]?.nights || 1,
        roomPrice: Number(defaultCat.base_nightly_rate) || 2500,
      },
    ]);
  };

  const removeRoomType = (index) => {
    if (roomsList.length > 1) {
      setRoomsList((prev) => prev.filter((_, i) => i !== index));
    }
  };

  // Billing Calculations
  const baseSubtotal = roomsList.reduce(
    (acc, item) => acc + Number(item.roomPrice * item.nights),
    0
  );
  const calculatedGst = Math.round((baseSubtotal * Number(gstPercent)) / 100);
  const grandTotal = baseSubtotal + calculatedGst - Number(discount || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    const mapIdentityType = (type) => {
      switch (type) {
        case "Aadhaar Card":
          return "AADHAR";
        case "Passport":
          return "PASSPORT";
        case "Driving License":
          return "DRIVING_LICENSE";
        case "Voter ID":
          return "VOTER_ID";
        default:
          return "AADHAR";
      }
    };

    const mapPaymentStatus = (status) => {
      switch (status) {
        case "Paid":
          return "PAID";
        case "Pending":
          return "PENDING";
        case "Partial":
          return "PARTIAL";
        default:
          return "PENDING";
      }
    };

    const mapPaymentMethod = (method) => {
      switch (method) {
        case "UPI":
          return "UPI";
        case "Card":
          return "CARD";
        case "Cash":
          return "CASH";
        case "Bank Transfer":
          return "BANK_TRANSFER";
        default:
          return "CASH";
      }
    };

    const formatTimeForApi = (timeStr) => {
      if (!timeStr) return null;
      const str = timeStr.trim();
      if (!str) return null;

      const ampmMatch = str.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)$/i);
      if (ampmMatch) {
        let hours = parseInt(ampmMatch[1], 10);
        const minutes = ampmMatch[2];
        const period = ampmMatch[3].toUpperCase();
        if (period === "PM" && hours < 12) hours += 12;
        if (period === "AM" && hours === 12) hours = 0;
        return `${String(hours).padStart(2, "0")}:${minutes}:00`;
      }

      const H24Match = str.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
      if (H24Match) {
        const hours = String(parseInt(H24Match[1], 10)).padStart(2, "0");
        const minutes = H24Match[2];
        const seconds = H24Match[3] || "00";
        return `${hours}:${minutes}:${seconds}`;
      }

      return null;
    };

    const firstRoomItem = roomsList[0];

    const apiPayload = {
      full_name: guest.name,
      mobile_number: guest.phone,
      email: guest.email || null,
      identity_proof_type: mapIdentityType(guest.identityType),
      identity_number: guest.identityNumber || null,
      address: guest.address || null,
      room_category: firstRoomItem?.roomCategoryId || null,
      room: firstRoomItem?.roomId || null,
      check_in_date: firstRoomItem?.checkInDate || null,
      check_in_time: formatTimeForApi(firstRoomItem?.checkInTime),
      check_out_date: firstRoomItem?.checkOutDate || null,
      check_out_time: formatTimeForApi(firstRoomItem?.checkOutTime),
      nights_stay: Number(firstRoomItem?.nights) || 1,
      price_per_night: Number(firstRoomItem?.roomPrice) || 0,
      room_subtotal: Number(baseSubtotal),
      gst_tax_percent: Number(gstPercent),
      gst_tax_amount: Number(calculatedGst),
      discount_amount: Number(discount || 0),
      final_payable_amount: Number(grandTotal),
      payment_status: mapPaymentStatus(amountStatus),
      payment_method: mapPaymentMethod(paymentMethod),
    };

    try {
      const response = await fetch("http://127.0.0.1:8000/api/reservations/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(apiPayload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errDetails = typeof errorData === "object" ? JSON.stringify(errorData) : "Failed to save reservation";
        throw new Error(errDetails);
      }

      const resData = await response.json();

      const newReservationObj = {
        id: resData.id ? `RES-${resData.id}` : `RES-${Math.floor(1000 + Math.random() * 9000)}`,
        guestName: guest.name || "New Guest",
        phone: guest.phone || "+91 99999 00000",
        email: guest.email,
        roomNumber: roomsList.map((r) => r.roomNumber).filter(Boolean).join(", "),
        roomType: roomsList.map((r) => r.roomType).filter(Boolean).join(" + "),
        checkInDate: roomsList[0]?.checkInDate || new Date().toISOString().split("T")[0],
        checkInTime: roomsList[0]?.checkInTime || "12:00 PM",
        checkOutDate: roomsList[0]?.checkOutDate || new Date().toISOString().split("T")[0],
        checkOutTime: roomsList[0]?.checkOutTime || "11:00 AM",
        nights: roomsList[0]?.nights || 1,
        totalAmount: grandTotal,
        gstPercent,
        gstAmount: calculatedGst,
        amountStatus,
        status: "Confirmed",
        payment: paymentMethod,
        upiId,
        address: guest.address,
        identityType: guest.identityType,
        identityNumber: guest.identityNumber,
      };

      onSave?.(newReservationObj);
      setSavedSuccess(true);
      setTimeout(() => {
        onBack?.();
      }, 1200);
    } catch (err) {
      console.error("API Reservation Error:", err);
      setErrorMessage(err.message || "Failed to submit reservation to server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-shell new-reservation-page">
      <div className="new-res-header">
        <button type="button" className="btn-back" onClick={onBack}>
          <ArrowLeft size={18} /> Back to Reservations
        </button>
        <h1>New Reservation Page</h1>
      </div>

      {savedSuccess && (
        <div className="success-banner">
          <CheckCircle size={20} /> Reservation created successfully! Returning to list...
        </div>
      )}

      {errorMessage && (
        <div className="error-banner">
          <AlertCircle size={20} /> Error: {errorMessage}
        </div>
      )}

      <form className="new-res-form" onSubmit={handleSubmit}>
        {/* Section 1: Guest Details */}
        <section className="form-card">
          <h2>1. Guest Details (Grid Layout)</h2>
          <div className="guest-grid">
            <label className="field-group">
              <span>Guest Full Name *</span>
              <input
                type="text"
                name="name"
                value={guest.name}
                onChange={handleGuestChange}
                placeholder="e.g. Rahul Sharma"
                required
              />
            </label>
            <label className="field-group">
              <span>Mobile Phone Number *</span>
              <input
                type="text"
                name="phone"
                value={guest.phone}
                onChange={handleGuestChange}
                placeholder="+91 98765 43210"
                required
              />
            </label>
            <label className="field-group">
              <span>Email Address</span>
              <input
                type="email"
                name="email"
                value={guest.email}
                onChange={handleGuestChange}
                placeholder="guest@example.com"
              />
            </label>
            <label className="field-group">
              <span>Identity Proof Type</span>
              <select
                name="identityType"
                value={guest.identityType}
                onChange={handleGuestChange}
              >
                <option>Aadhaar Card</option>
                <option>Passport</option>
                <option>Driving License</option>
                <option>Voter ID</option>
              </select>
            </label>
            <label className="field-group">
              <span>Identity Number</span>
              <input
                type="text"
                name="identityNumber"
                value={guest.identityNumber}
                onChange={handleGuestChange}
                placeholder="XXXX-XXXX-XXXX"
              />
            </label>
            <label className="field-group field-group--full">
              <span>Address</span>
              <input
                type="text"
                name="address"
                value={guest.address}
                onChange={handleGuestChange}
                placeholder="City, State, Country"
              />
            </label>
          </div>
        </section>

        {/* Section 2: Room Types & Multi-Room Add Option */}
        <section className="form-card">
          <div className="section-head-between">
            <h2>2. Room Type & Schedule Details</h2>
            <button
              type="button"
              className="btn-add-room-type"
              onClick={addRoomType}
            >
              <Plus size={16} /> Add Another Room Type
            </button>
          </div>

          <div className="rooms-stack">
            {roomsList.map((roomItem, idx) => {
              const availableRoomsForCategory = rooms.filter(
                (rm) => String(rm.room_category) === String(roomItem.roomCategoryId)
              );

              return (
                <div key={idx} className="room-block-card">
                  <div className="room-block-title">
                    <span>Room Selection #{idx + 1}</span>
                    {roomsList.length > 1 && (
                      <button
                        type="button"
                        className="btn-remove-room"
                        onClick={() => removeRoomType(idx)}
                      >
                        <Trash2 size={15} /> Remove
                      </button>
                    )}
                  </div>

                  <div className="room-block-grid">
                    {/* Dynamic Room Category Select Options */}
                    <label className="field-group">
                      <span>Room Category *</span>
                      <select
                        value={roomItem.roomCategoryId}
                        onChange={(e) =>
                          handleRoomChange(idx, "roomCategoryId", e.target.value)
                        }
                        required
                      >
                        <option value="">-- Select Category --</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.category_name} (₹{cat.base_nightly_rate}/night)
                          </option>
                        ))}
                        {categories.length === 0 && (
                          <>
                            <option value="Standard">Standard Room</option>
                            <option value="Deluxe AC">Deluxe AC Room</option>
                            <option value="Double Room">Double Room</option>
                          </>
                        )}
                      </select>
                    </label>

                    {/* Dynamic Room Number Select Options for selected Room Category */}
                    <label className="field-group">
                      <span>Room Number Option *</span>
                      <select
                        value={roomItem.roomId}
                        onChange={(e) =>
                          handleRoomChange(idx, "roomId", e.target.value)
                        }
                        required
                      >
                        <option value="">-- Select Room Number --</option>
                        {availableRoomsForCategory.map((rm) => (
                          <option key={rm.id} value={rm.id}>
                            Room {rm.room_number} ({rm.status})
                          </option>
                        ))}
                        {availableRoomsForCategory.length === 0 && rooms.length > 0 && (
                          <option value="">No rooms created in this category</option>
                        )}
                        {rooms.length === 0 && (
                          <option value="101">Room 101</option>
                        )}
                      </select>
                    </label>

                    <label className="field-group">
                      <span>Check-In Date</span>
                      <input
                        type="date"
                        value={roomItem.checkInDate}
                        onChange={(e) =>
                          handleRoomChange(idx, "checkInDate", e.target.value)
                        }
                        required
                      />
                    </label>

                    <label className="field-group">
                      <span>Check-In Time</span>
                      <input
                        type="text"
                        value={roomItem.checkInTime}
                        onChange={(e) =>
                          handleRoomChange(idx, "checkInTime", e.target.value)
                        }
                      />
                    </label>

                    <label className="field-group">
                      <span>Check-Out Date</span>
                      <input
                        type="date"
                        value={roomItem.checkOutDate}
                        onChange={(e) =>
                          handleRoomChange(idx, "checkOutDate", e.target.value)
                        }
                        required
                      />
                    </label>

                    <label className="field-group">
                      <span>Check-Out Time</span>
                      <input
                        type="text"
                        value={roomItem.checkOutTime}
                        onChange={(e) =>
                          handleRoomChange(idx, "checkOutTime", e.target.value)
                        }
                      />
                    </label>

                    <label className="field-group">
                      <span>Nights Stay</span>
                      <input
                        type="number"
                        min="1"
                        value={roomItem.nights}
                        onChange={(e) =>
                          handleRoomChange(idx, "nights", e.target.value)
                        }
                      />
                    </label>

                    <label className="field-group">
                      <span>Price Per Night (₹)</span>
                      <input
                        type="number"
                        value={roomItem.roomPrice}
                        onChange={(e) =>
                          handleRoomChange(idx, "roomPrice", e.target.value)
                        }
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 3: Payment Method, Tax & Final Save */}
        <section className="form-card">
          <h2>3. Payment Method & Billing Details</h2>

          <div className="billing-summary-box">
            <div className="billing-line">
              <span>Rooms Subtotal:</span>
              <strong>₹{baseSubtotal.toLocaleString("en-IN")}</strong>
            </div>
            <div className="billing-line">
              <span>GST Tax ({gstPercent}%):</span>
              <strong>+₹{calculatedGst.toLocaleString("en-IN")}</strong>
            </div>
            <div className="billing-line">
              <span>Discount:</span>
              <strong>-₹{Number(discount || 0).toLocaleString("en-IN")}</strong>
            </div>
            <div className="billing-line billing-line--total">
              <span>Final Payable Amount:</span>
              <strong>₹{grandTotal.toLocaleString("en-IN")}</strong>
            </div>
          </div>

          <div className="payment-grid">
            <label className="field-group">
              <span>GST Tax %</span>
              <select
                value={gstPercent}
                onChange={(e) => setGstPercent(e.target.value)}
              >
                <option value={12}>12% GST</option>
                <option value={18}>18% GST</option>
                <option value={5}>5% GST</option>
                <option value={0}>0% Exemption</option>
              </select>
            </label>

            <label className="field-group">
              <span>Discount Amount (₹)</span>
              <input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
              />
            </label>

            <label className="field-group">
              <span>Payment Status</span>
              <select
                value={amountStatus}
                onChange={(e) => setAmountStatus(e.target.value)}
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Partial">Partial</option>
              </select>
            </label>

            <label className="field-group">
              <span>Payment Method</span>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="UPI">UPI Payment</option>
                <option value="Card">Credit/Debit Card</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </label>

            {paymentMethod === "UPI" && (
              <label className="field-group field-group--full">
                <span>UPI ID / Reference Number</span>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="e.g. mobile@upi or okaxis"
                />
              </label>
            )}
          </div>
        </section>

        {/* Form Actions Footer Bar */}
        <div className="form-save-bar">
          <button type="button" className="btn-cancel" onClick={onBack} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="submit" className="btn-save-reservation" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="spin" style={{ animation: "spin 1s linear infinite", display: "inline-block" }} /> Saving...
              </>
            ) : (
              "Save Reservation"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}


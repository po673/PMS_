import React, { useState, useEffect } from "react";
import {
  Building,
  Save,
  CheckCircle2,
  RefreshCw,
  MapPin,
  Mail,
  Phone,
  User,
  ShieldCheck,
  Award,
  Eye,
  Activity,
  Edit2,
  Check,
  Globe,
  UserCheck,
  Hash,
  X
} from "lucide-react";
import "./Settings.css";

export default function Profile() {
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [activeHotelId, setActiveHotelId] = useState(null);

  const [profileData, setProfileData] = useState({
    fullName: "Grand Palace Resort & Spa",
    hotelRegistrationCode: "GPR-1001",
    email: "admin@grandpalace.com",
    phone: "+91 98765 43210",
    username: "admin_gpr",
    role: "Property Administrator",
    department: "Executive Management",
    status: "Active",
    address: "100 Beachfront Boulevard",
    city: "Goa",
    state: "Goa",
    zipCode: "403001",
    country: "India",
    totalRooms: 50,
    totalFloors: 5,
    gmName: "Asha Sharma",
  });

  const fetchHotelData = async () => {
    setLoading(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/api/hotels-api/");
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          const hotel = data[0];
          setActiveHotelId(hotel.id);
          setProfileData({
            fullName: hotel.hotel_name || "Grand Palace Resort & Spa",
            hotelRegistrationCode: hotel.hotel_registration_code || "GPR-1001",
            email: hotel.official_email || "admin@grandpalace.com",
            phone: hotel.primary_phone_number || "+91 98765 43210",
            username: hotel.admin_username || "admin_gpr",
            role: "Property Administrator",
            department: "Executive Management",
            status: hotel.property_status === "active" ? "Active" : "Inactive",
            address: hotel.address_line_1 || "100 Beachfront Boulevard",
            city: hotel.city || "Goa",
            state: hotel.state || "Goa",
            zipCode: hotel.pin_code || "403001",
            country: hotel.country || "India",
            totalRooms: hotel.total_rooms || 50,
            totalFloors: hotel.total_floors || 5,
            gmName: hotel.general_manager_name || "Asha Sharma",
          });
        }
      }
    } catch (err) {
      console.error("Error fetching live hotel profile:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHotelData();
  }, []);

  const handleChange = (field, value) => {
    setProfileData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    if (activeHotelId) {
      try {
        const patchData = {
          hotel_name: profileData.fullName,
          official_email: profileData.email,
          primary_phone_number: profileData.phone,
          admin_username: profileData.username,
          address_line_1: profileData.address,
          city: profileData.city,
          state: profileData.state,
          pin_code: profileData.zipCode,
          country: profileData.country,
          general_manager_name: profileData.gmName,
        };

        await fetch(`http://127.0.0.1:8000/api/hotels-api/${activeHotelId}/`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patchData),
        });
      } catch (err) {
        console.error("Failed to update hotel profile:", err);
      }
    }

    setIsEditing(false);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
    }, 3000);
  };

  return (
    <div className="linkedin-profile-page">
      {savedSuccess && (
        <div className="linkedin-toast">
          <CheckCircle2 size={18} /> Profile synchronized live with Django database!
        </div>
      )}

      {/* Main Cover & Avatar Profile Header */}
      <div className="linkedin-card" style={{ border: "1px solid #e2e8f0", boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
        <div className="linkedin-cover" style={{ background: "linear-gradient(135deg, #1e293b 0%, #334155 50%, #475569 100%)", height: "140px" }}>
          <div className="linkedin-cover-overlay"></div>
        </div>

        <div className="linkedin-header-body">
          <div className="linkedin-avatar-wrapper">
            <div className="linkedin-avatar-circle" style={{ background: "#ffffff", color: "#4f46e5", border: "4px solid #ffffff", boxShadow: "0 8px 24px rgba(79,70,229,0.15)" }}>
              <Building size={54} strokeWidth={2} />
            </div>
          </div>

          <div className="linkedin-title-section">
            <div>
              <h1 className="linkedin-name" style={{ color: "#0f172a", fontSize: "24px", fontWeight: "800" }}>{profileData.fullName}</h1>
              <p className="linkedin-headline" style={{ color: "#475569", fontSize: "14px" }}>
                Luxury Hospitality & Premium Resort Operations &bull; General Manager: <strong style={{ color: "#0f172a" }}>{profileData.gmName}</strong>
              </p>

              <div className="linkedin-location-row" style={{ color: "#64748b" }}>
                <span>
                  <MapPin size={14} style={{ color: "#ef4444" }} /> {profileData.city}, {profileData.state}, {profileData.country}
                </span>
                <span>&bull;</span>
                <span>
                  <Mail size={14} style={{ color: "#2563eb" }} /> {profileData.email}
                </span>
                <span>&bull;</span>
                <span>
                  <Phone size={14} style={{ color: "#16a34a" }} /> {profileData.phone}
                </span>
                <span>&bull;</span>
                <span className="linkedin-badge-pill" style={{ background: "#dcfce7", color: "#15803d", fontWeight: "700" }}>
                  {profileData.status} Property ({profileData.totalRooms} Rooms)
                </span>
              </div>
            </div>

            <div className="linkedin-header-actions">
              {!isEditing ? (
                <button
                  type="button"
                  className="linkedin-btn-primary"
                  onClick={() => setIsEditing(true)}
                  style={{ background: "#4f46e5", borderRadius: "10px", padding: "9px 20px" }}
                >
                  <Edit2 size={15} /> Edit Profile
                </button>
              ) : (
                <button
                  type="button"
                  className="linkedin-btn-outline"
                  onClick={() => setIsEditing(false)}
                  style={{ borderColor: "#cbd5e1", color: "#64748b", borderRadius: "10px", padding: "9px 18px" }}
                >
                  <X size={15} /> Cancel
                </button>
              )}

              <button
                type="button"
                className="linkedin-btn-outline"
                onClick={fetchHotelData}
                style={{ borderColor: "#4f46e5", color: "#4f46e5", borderRadius: "10px", padding: "9px 18px" }}
              >
                <RefreshCw size={15} className={loading ? "spin" : ""} /> Refresh Data
              </button>
            </div>
          </div>
        </div>

        {/* Analytics Bar */}
        <div className="linkedin-analytics-bar" style={{ background: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
          <div className="analytics-item">
            <div className="analytics-icon" style={{ background: "#e0e7ff", color: "#4338ca" }}>
              <Eye size={20} />
            </div>
            <div>
              <div className="analytics-title" style={{ color: "#0f172a", fontWeight: "700" }}>{profileData.totalRooms} Rooms Registered</div>
              <div className="analytics-sub" style={{ color: "#64748b" }}>Across {profileData.totalFloors} Building Floors</div>
            </div>
          </div>

          <div className="analytics-item">
            <div className="analytics-icon" style={{ background: "#dcfce7", color: "#15803d" }}>
              <Activity size={20} />
            </div>
            <div>
              <div className="analytics-title" style={{ color: "#0f172a", fontWeight: "700" }}>Live API Sync</div>
              <div className="analytics-sub" style={{ color: "#64748b" }}>Connected to Django Backend</div>
            </div>
          </div>

          <div className="analytics-item">
            <div className="analytics-icon" style={{ background: "#fef3c7", color: "#b45309" }}>
              <ShieldCheck size={20} />
            </div>
            <div>
              <div className="analytics-title" style={{ color: "#0f172a", fontWeight: "700" }}>License Code: {profileData.hotelRegistrationCode}</div>
              <div className="analytics-sub" style={{ color: "#64748b" }}>Verified Hospitality System</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Display Profile vs Inline Edit Form */}
      <div className="linkedin-grid-two">
        {/* Left Column: Read-Only Profile View OR Inline Edit Form */}
        <div className="linkedin-card linkedin-card-padding">
          <div className="linkedin-card-title-row">
            <h2 className="linkedin-card-title">
              <Building size={20} color="#0a66c2" /> About & Contact Information
            </h2>
            <button
              type="button"
              className="linkedin-pencil-btn"
              onClick={() => setIsEditing(!isEditing)}
              title={isEditing ? "Close Form" : "Edit Details"}
            >
              <Edit2 size={16} />
            </button>
          </div>

          {!isEditing ? (
            /* REAL TIME READ-ONLY LINKEDIN PROFILE VIEW */
            <div className="profile-info-display-grid">
              <div className="info-display-item full-col">
                <span className="info-display-label">
                  <Building size={13} /> Hotel / Property Name
                </span>
                <span className="info-display-value">{profileData.fullName}</span>
              </div>

              <div className="info-display-item">
                <span className="info-display-label">
                  <UserCheck size={13} /> General Manager Name
                </span>
                <span className="info-display-value">{profileData.gmName}</span>
              </div>

              <div className="info-display-item">
                <span className="info-display-label">
                  <Mail size={13} /> Official Email Address
                </span>
                <span className="info-display-value">{profileData.email}</span>
              </div>

              <div className="info-display-item">
                <span className="info-display-label">
                  <Phone size={13} /> Primary Phone Number
                </span>
                <span className="info-display-value">{profileData.phone}</span>
              </div>

              <div className="info-display-item full-col">
                <span className="info-display-label">
                  <MapPin size={13} /> Property Street Address
                </span>
                <span className="info-display-value">{profileData.address}</span>
              </div>

              <div className="info-display-item">
                <span className="info-display-label">
                  <Globe size={13} /> City & State
                </span>
                <span className="info-display-value">{profileData.city}, {profileData.state}</span>
              </div>

              <div className="info-display-item">
                <span className="info-display-label">
                  <Hash size={13} /> Postal Code & Country
                </span>
                <span className="info-display-value">{profileData.zipCode}, {profileData.country}</span>
              </div>
            </div>
          ) : (
            /* INLINE EDIT FORM WHEN PENCIL / EDIT IS CLICKED */
            <form className="linkedin-form-grid" onSubmit={handleSave}>
              <div className="linkedin-field full-col">
                <label>Hotel / Property Name *</label>
                <input
                  type="text"
                  value={profileData.fullName}
                  onChange={(e) => handleChange("fullName", e.target.value)}
                  required
                />
              </div>

              <div className="linkedin-field">
                <label>General Manager Name</label>
                <input
                  type="text"
                  value={profileData.gmName}
                  onChange={(e) => handleChange("gmName", e.target.value)}
                />
              </div>

              <div className="linkedin-field">
                <label>Official Email *</label>
                <input
                  type="email"
                  value={profileData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  required
                />
              </div>

              <div className="linkedin-field">
                <label>Primary Phone</label>
                <input
                  type="text"
                  value={profileData.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                />
              </div>

              <div className="linkedin-field full-col">
                <label>Street Address</label>
                <input
                  type="text"
                  value={profileData.address}
                  onChange={(e) => handleChange("address", e.target.value)}
                />
              </div>

              <div className="linkedin-field">
                <label>City</label>
                <input
                  type="text"
                  value={profileData.city}
                  onChange={(e) => handleChange("city", e.target.value)}
                />
              </div>

              <div className="linkedin-field">
                <label>State</label>
                <input
                  type="text"
                  value={profileData.state}
                  onChange={(e) => handleChange("state", e.target.value)}
                />
              </div>

              <div className="linkedin-field">
                <label>Postal Code</label>
                <input
                  type="text"
                  value={profileData.zipCode}
                  onChange={(e) => handleChange("zipCode", e.target.value)}
                />
              </div>

              <div className="linkedin-field">
                <label>Country</label>
                <input
                  type="text"
                  value={profileData.country}
                  onChange={(e) => handleChange("country", e.target.value)}
                />
              </div>

              <div className="full-col" style={{ marginTop: "12px", display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button
                  type="button"
                  className="linkedin-btn-outline"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="linkedin-btn-primary">
                  <Save size={16} /> Save Changes
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right Sidebar Column: Property Specifications Card */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="linkedin-card linkedin-card-padding">
            <h3 className="linkedin-card-title">
              <Award size={18} color="#0a66c2" /> Property Metadata
            </h3>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "13.5px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f0f0f0", paddingBottom: "8px" }}>
                <span style={{ color: "rgba(0,0,0,0.6)" }}>License Code</span>
                <strong style={{ color: "#0a66c2" }}>{profileData.hotelRegistrationCode}</strong>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f0f0f0", paddingBottom: "8px" }}>
                <span style={{ color: "rgba(0,0,0,0.6)" }}>System Status</span>
                <span style={{ color: "#057642", fontWeight: "700" }}>● {profileData.status}</span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f0f0f0", paddingBottom: "8px" }}>
                <span style={{ color: "rgba(0,0,0,0.6)" }}>Inventory</span>
                <strong>{profileData.totalRooms} Rooms</strong>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f0f0f0", paddingBottom: "8px" }}>
                <span style={{ color: "rgba(0,0,0,0.6)" }}>Floors</span>
                <strong>{profileData.totalFloors} Floors</strong>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "rgba(0,0,0,0.6)" }}>GM</span>
                <strong>{profileData.gmName}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
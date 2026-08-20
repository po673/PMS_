import { useState, useEffect, useMemo } from "react";
import {
  LogIn,
  LogOut,
  Bed,
  BedDouble,
  Crown,
  Sparkles,
  Filter,
  Radio,
  CalendarPlus,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Building2,
  Tag,
  Calendar,
  User,
  BarChart2,
  Bell,
  Utensils,
  SprayCan,
  Wine,
  Flower2,
  CalendarDays,
  Zap,
} from "lucide-react";
import StatCard from "../../components/StatCard/StatCard";
import RoomKeyBadge from "../../components/RoomKeyBadge/RoomKeyBadge";
import RevenueChart from "../../charts/RevenueChart/RevenueChart";
import CumulativeAreaChart from "../../charts/CumulativeAreaChart/CumulativeAreaChart";
import { roomTypes as initialRoomTypes } from "../../data/rooms";
import { reservations as initialReservations } from "../../data/reservations";
import "./Dashboard.css";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export default function Dashboard({ reservationsList, roomTypesList, onNavigate }) {
  const [dbCategories, setDbCategories] = useState([]);
  const [dbReservations, setDbReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filter, setFilter] = useState("all");
  const [time, setTime] = useState(new Date());

  // Current year & month default (e.g. "2026-08")
  const defaultYearMonth = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;
  const [selectedMonthYear, setSelectedMonthYear] = useState(defaultYearMonth);


  // Real-time ticking clock
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch live room categories, room inventory, and reservations from Django API
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [catRes, roomRes, resRes] = await Promise.all([
        fetch("http://127.0.0.1:8000/api/room-categories/"),
        fetch("http://127.0.0.1:8000/api/rooms/"),
        fetch("http://127.0.0.1:8000/api/reservations/"),
      ]);

      let categoriesData = [];
      let roomsData = [];
      let reservationsData = [];

      if (catRes.ok) categoriesData = await catRes.json();
      if (roomRes.ok) roomsData = await roomRes.json();
      if (resRes.ok) reservationsData = await resRes.json();

      setDbReservations(reservationsData);

      if (categoriesData.length > 0 && roomsData.length > 0) {
        // Group rooms by category
        const groupedCategories = categoriesData.map((cat) => {
          const catRooms = roomsData
            .filter((r) => String(r.room_category) === String(cat.id))
            .map((r) => {
              let mappedStatus = "available";
              const st = (r.status || "").toUpperCase();
              if (st === "OCCUPIED") mappedStatus = "occupied";
              else if (st === "MAINTENANCE" || st === "OUT_OF_SERVICE" || st === "RESERVED") mappedStatus = "cleaning";
              else mappedStatus = "available";

              return {
                number: r.room_number,
                status: mappedStatus,
                rawStatus: r.status,
                floor: r.floor,
                price: r.nightly_price,
                capacity: r.max_guest_capacity,
              };
            });

          return {
            id: String(cat.id),
            name: cat.category_name,
            code: cat.category_code,
            rate: cat.base_nightly_rate,
            capacity: cat.max_guest_capacity,
            rooms: catRooms,
          };
        });

        setDbCategories(groupedCategories);
      } else {
        setDbCategories(roomTypesList || initialRoomTypes);
      }
    } catch (err) {
      console.error("Failed to load DB dashboard data:", err);
      setDbCategories(roomTypesList || initialRoomTypes);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const activeCategories = dbCategories.length > 0 ? dbCategories : (roomTypesList || initialRoomTypes);
  const activeReservations = dbReservations.length > 0 ? dbReservations : (reservationsList || initialReservations);

  // Combine seed and current reservations for full historical data analytics
  const allReservationsCombined = useMemo(() => {
    const map = new Map();
    [...initialReservations, ...(reservationsList || []), ...dbReservations].forEach((res) => {
      const key = res.id || `${res.guestName}_${res.check_in_date || res.checkInDate}`;
      map.set(key, res);
    });
    return Array.from(map.values());
  }, [dbReservations, reservationsList]);

  // Generate selectable Month options dynamically from current date + reservation history
  const monthOptions = useMemo(() => {
    const monthsSet = new Set();
    // Always include current month
    const now = new Date();
    const currKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    monthsSet.add(currKey);

    allReservationsCombined.forEach((r) => {
      const dateStr = r.check_in_date || r.checkInDate;
      if (dateStr && dateStr.length >= 7) {
        const ym = dateStr.substring(0, 7); // e.g. "2026-07"
        monthsSet.add(ym);
      }
    });

    const sortedList = Array.from(monthsSet).sort().reverse();
    return sortedList.map((ym) => {
      const [y, m] = ym.split("-");
      const monthIdx = parseInt(m, 10) - 1;
      return {
        key: ym,
        label: `${MONTH_NAMES[monthIdx]} ${y}`,
        year: parseInt(y, 10),
        month: monthIdx,
      };
    });
  }, [allReservationsCombined]);

  // Calculate daily & cumulative revenue for selected month
  const {
    monthlyRevenueChartData,
    cumulativeRevenueChartData,
    hasMonthData,
    totalMonthlyRevenue,
    totalMonthlyBookings,
    selectedMonthLabel,
    selectedMonthDays,
  } = useMemo(() => {
    if (!selectedMonthYear) {
      return {
        monthlyRevenueChartData: [],
        cumulativeRevenueChartData: [],
        hasMonthData: false,
        totalMonthlyRevenue: 0,
        totalMonthlyBookings: 0,
        selectedMonthLabel: "",
        selectedMonthDays: [],
      };
    }

    const [yearStr, monthStr] = selectedMonthYear.split("-");
    const year = parseInt(yearStr, 10);
    const monthIdx = parseInt(monthStr, 10) - 1;
    const monthLabel = `${MONTH_NAMES[monthIdx]} ${year}`;

    // Total days in selected month
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();

    // Map daily total revenue & booking count
    const dailyRevMap = {};
    const dailyBookingMap = {};
    for (let d = 1; d <= daysInMonth; d++) {
      dailyRevMap[d] = 0;
      dailyBookingMap[d] = 0;
    }

    let monthTotalRev = 0;
    let monthTotalBookingsCount = 0;

    allReservationsCombined.forEach((r) => {
      const checkIn = r.check_in_date || r.checkInDate;
      if (checkIn) {
        const rDate = new Date(checkIn);
        if (rDate.getFullYear() === year && rDate.getMonth() === monthIdx) {
          const dayNum = rDate.getDate();
          const amt = Number(r.final_payable_amount || r.totalAmount || r.total_amount || 0);
          dailyRevMap[dayNum] = (dailyRevMap[dayNum] || 0) + amt;
          dailyBookingMap[dayNum] = (dailyBookingMap[dayNum] || 0) + 1;
          monthTotalRev += amt;
          monthTotalBookingsCount += 1;
        }
      }
    });

    const hasData = monthTotalRev > 0 || monthTotalBookingsCount > 0;

    // Build Bar Chart data (Revenue Overview)
    const barData = [];
    // Build Area Chart data (Cumulative Revenue Trend)
    const areaData = [];
    let runningTotal = 0;

    for (let d = 1; d <= daysInMonth; d++) {
      const dayRev = dailyRevMap[d] || 0;
      const dayBookings = dailyBookingMap[d] || 0;
      runningTotal += dayRev;

      // Short day label e.g., "Aug 1", "Jul 15"
      const shortMonth = MONTH_NAMES[monthIdx].substring(0, 3);
      const dayLabel = `${shortMonth} ${d}`;

      barData.push({
        label: dayLabel,
        revenue: dayRev,
        bookings: dayBookings,
      });

      areaData.push({
        day: dayLabel,
        daily: dayRev,
        cumulative: runningTotal,
      });
    }

    return {
      monthlyRevenueChartData: barData,
      cumulativeRevenueChartData: areaData,
      hasMonthData: hasData,
      totalMonthlyRevenue: monthTotalRev,
      totalMonthlyBookings: monthTotalBookingsCount,
      selectedMonthLabel: monthLabel,
      selectedMonthDays: Array.from({ length: daysInMonth }, (_, i) => i + 1),
    };
  }, [selectedMonthYear, allReservationsCombined]);

  const todayStr = new Date().toISOString().split("T")[0];

  // 1. Total rooms count & status breakdown from database categories
  const totalRooms = activeCategories.reduce((acc, cat) => acc + cat.rooms.length, 0);
  const availableCount = activeCategories.reduce(
    (acc, cat) => acc + cat.rooms.filter((r) => r.status === "available").length,
    0
  );
  const occupiedCount = activeCategories.reduce(
    (acc, cat) => acc + cat.rooms.filter((r) => r.status === "occupied").length,
    0
  );
  const cleaningCount = activeCategories.reduce(
    (acc, cat) => acc + cat.rooms.filter((r) => r.status === "cleaning").length,
    0
  );

  // 2. Calculations based on reservations database
  const todayCheckIns = activeReservations.filter((r) => (r.check_in_date || r.checkInDate) === todayStr).length;
  const todayCheckOuts = activeReservations.filter((r) => (r.check_out_date || r.checkOutDate) === todayStr).length;


  const statCards = [
    {
      key: "checkin",
      icon: LogIn,
      label: "Today's Check-in",
      value: todayCheckIns.toString(),
      trend: { direction: "up", value: `${todayCheckIns} scheduled today` },
      tone: "brass",
    },
    {
      key: "checkout",
      icon: LogOut,
      label: "Today's Check-out",
      value: todayCheckOuts.toString(),
      trend: { direction: "up", value: `${todayCheckOuts} scheduled today` },
      tone: "ok",
    },
    ...activeCategories.map((cat, idx) => {
      const occ = cat.rooms.filter((r) => r.status === "occupied").length;
      const avail = cat.rooms.filter((r) => r.status === "available").length;
      const maint = cat.rooms.filter((r) => r.status === "cleaning").length;
      const total = cat.rooms.length;

      let IconComponent = BedDouble;
      let tone = "ink";
      const catName = (cat.name || "").toLowerCase();

      if (catName.includes("deluxe") || catName.includes("suite") || catName.includes("ocean")) {
        IconComponent = Crown;
        tone = "crown";
      } else if (catName.includes("standard")) {
        IconComponent = Bed;
        tone = "info";
      } else if (catName.includes("double") || catName.includes("family")) {
        IconComponent = BedDouble;
        tone = "purple";
      } else {
        const tones = ["brass", "ok", "info", "crown", "purple"];
        tone = tones[idx % tones.length];
      }

      return {
        key: cat.id,
        icon: IconComponent,
        label: cat.name,
        value: `${avail} / ${total}`,
        subtext: "Avail / Total",
        details: [
          { label: "Occupied", value: occ, type: "occupied" },
          { label: "Maint", value: maint, type: "cleaning" },
        ],
        tone: tone,
      };
    }),
  ];

  return (
    <div className="dashboard">
      {/* Header with Background Image & Profile details */}
      <header className="dashboard__hero-header">
        <div className="dashboard__hero-overlay"></div>
        <div className="dashboard__hero-content">
          <div className="dashboard__user-info">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
              alt="Asha (Property Manager)"
              className="dashboard__user-avatar"
            />
            <div>
              <span className="dashboard__company-tag">Grand Palace Resort & Spa</span>
              <h1 className="dashboard__user-name">Welcome back!</h1>
              <p className="dashboard__hero-subtitle">
                Luxury accommodation, exceptional hospitality, fine dining, and relaxing <br /> experiences—all in one unforgettable destination.
              </p>
            </div>
          </div>

          <div className="dashboard__hero-actions">
            <button
              type="button"
              className="dashboard__quick-res-btn"
              onClick={() => onNavigate?.("reservations")}
            >
              <CalendarPlus size={18} />
              <span>Quick Reservation</span>
            </button>

            <button
              type="button"
              className="dashboard__quick-res-btn"
              onClick={fetchDashboardData}
              style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(6px)", border: "1px solid rgba(255,255,255,0.3)" }}
              title="Refresh DB Data"
            >
              <RefreshCw size={16} className={loading ? "spin" : ""} />
              <span>Refresh</span>
            </button>

            <div className="dashboard__live-badge">
              <Radio size={16} className="dashboard__pulse-icon" />
              <div className="dashboard__live-clock">
                <span className="dashboard__live-status">LIVE DB SYSTEM</span>
                <span className="dashboard__time">{time.toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Key Statistics Cards */}
      <section className="dashboard__stats" aria-label="Key statistics">
        {statCards.map((card) => (
          <StatCard key={card.key} {...card} />
        ))}
      </section>

      {/* Row: 50% Quick Access Operations | 50% Hotel Services */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: "1.5rem", marginBottom: "2rem" }}>

        {/* Left 50%: Quick Access Operations Section */}
        <section className="dashboard__quick-access-section" style={{ height: "100%" }}>
          <div className="dashboard-card" style={{ padding: "1.5rem", height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <h2 style={{ fontSize: "1.2rem", fontWeight: "700", color: "var(--color-navy, #1e293b)", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Zap size={18} style={{ color: "#f59e0b" }} /> Quick Access Operations
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "0.85rem", flexGrow: 1 }}>
              <div
                className="quick-access-btn"
                onClick={() => onNavigate?.("hotels")}
                style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "0.85rem 1rem", display: "flex", alignItems: "center", gap: "0.75rem", cursor: "pointer", transition: "all 0.2s ease" }}
              >
                <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: "#e0e7ff", color: "#4338ca", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.15rem", flexShrink: 0 }}><Building2 size={20} /></div>
                <div>
                  <h4 style={{ margin: "0 0 2px 0", fontSize: "0.9rem", fontWeight: "700", color: "#1e293b" }}>Hotels</h4>
                  <p style={{ margin: 0, fontSize: "0.75rem", color: "#64748b" }}>Manage properties</p>
                </div>
              </div>

              <div
                className="quick-access-btn"
                onClick={() => onNavigate?.("room-categories")}
                style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "0.85rem 1rem", display: "flex", alignItems: "center", gap: "0.75rem", cursor: "pointer", transition: "all 0.2s ease" }}
              >
                <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: "#fef3c7", color: "#b45309", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.15rem", flexShrink: 0 }}><Tag size={20} /></div>
                <div>
                  <h4 style={{ margin: "0 0 2px 0", fontSize: "0.9rem", fontWeight: "700", color: "#1e293b" }}>Categories</h4>
                  <p style={{ margin: 0, fontSize: "0.75rem", color: "#64748b" }}>Room types & rates</p>
                </div>
              </div>

              <div
                className="quick-access-btn"
                onClick={() => onNavigate?.("rooms")}
                style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "0.85rem 1rem", display: "flex", alignItems: "center", gap: "0.75rem", cursor: "pointer", transition: "all 0.2s ease" }}
              >
                <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: "#dcfce7", color: "#15803d", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.15rem", flexShrink: 0 }}><Bed size={20} /></div>
                <div>
                  <h4 style={{ margin: "0 0 2px 0", fontSize: "0.9rem", fontWeight: "700", color: "#1e293b" }}>Rooms</h4>
                  <p style={{ margin: 0, fontSize: "0.75rem", color: "#64748b" }}>Inventory status</p>
                </div>
              </div>

              <div
                className="quick-access-btn"
                onClick={() => onNavigate?.("reservations")}
                style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "0.85rem 1rem", display: "flex", alignItems: "center", gap: "0.75rem", cursor: "pointer", transition: "all 0.2s ease" }}
              >
                <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: "#e0f2fe", color: "#0369a1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.15rem", flexShrink: 0 }}><Calendar size={20} /></div>
                <div>
                  <h4 style={{ margin: "0 0 2px 0", fontSize: "0.9rem", fontWeight: "700", color: "#1e293b" }}>Reservations</h4>
                  <p style={{ margin: 0, fontSize: "0.75rem", color: "#64748b" }}>Bookings & check-in</p>
                </div>
              </div>

              <div
                className="quick-access-btn"
                onClick={() => onNavigate?.("guests")}
                style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "0.85rem 1rem", display: "flex", alignItems: "center", gap: "0.75rem", cursor: "pointer", transition: "all 0.2s ease" }}
              >
                <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: "#fce7f3", color: "#be185d", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.15rem", flexShrink: 0 }}><User size={20} /></div>
                <div>
                  <h4 style={{ margin: "0 0 2px 0", fontSize: "0.9rem", fontWeight: "700", color: "#1e293b" }}>Guests</h4>
                  <p style={{ margin: 0, fontSize: "0.75rem", color: "#64748b" }}>Profiles & logs</p>
                </div>
              </div>

              <div
                className="quick-access-btn"
                onClick={() => onNavigate?.("reports")}
                style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "0.85rem 1rem", display: "flex", alignItems: "center", gap: "0.75rem", cursor: "pointer", transition: "all 0.2s ease" }}
              >
                <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: "#f3e8ff", color: "#7e22ce", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.15rem", flexShrink: 0 }}><BarChart2 size={20} /></div>
                <div>
                  <h4 style={{ margin: "0 0 2px 0", fontSize: "0.9rem", fontWeight: "700", color: "#1e293b" }}>Reports</h4>
                  <p style={{ margin: 0, fontSize: "0.75rem", color: "#64748b" }}>Financial analytics</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right 50%: Hotel Services Card */}
        <section className="dashboard__hotel-services-section" style={{ height: "100%", marginBottom: 0 }}>
          <div className="dashboard-card hotel-services-card" style={{ height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div className="hotel-services-card__header" style={{ marginBottom: "1rem", paddingBottom: "0.75rem" }}>
              <div className="hotel-services-card__title-group">
                <span className="services-bell-icon" style={{ width: "38px", height: "38px", display: "flex", alignItems: "center", justifyContent: "center", background: "#e0e7ff", color: "#4338ca", borderRadius: "10px" }}><Bell size={20} /></span>
                <div>
                  <h2 style={{ fontSize: "1.2rem", fontWeight: "700" }}>HOTEL SERVICES</h2>
                  <p className="hotel-services-card__subtitle" style={{ fontSize: "0.75rem" }}>
                    In-house guest requests & amenities
                  </p>
                </div>
              </div>
            </div>

            <div className="hotel-services-grid" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "0.85rem", flexGrow: 1 }}>
              <div className="service-box service-box--room" style={{ padding: "0.85rem 1rem" }}>
                <div className="service-box__icon-wrap" style={{ width: "38px", height: "38px", display: "flex", alignItems: "center", justifyContent: "center" }}><Utensils size={18} /></div>
                <div className="service-box__content">
                  <span className="service-box__title" style={{ fontSize: "0.9rem" }}>Room Service</span>
                  <span className="service-box__status" style={{ fontSize: "0.75rem" }}>2 Active Orders</span>
                </div>
              </div>

              <div className="service-box service-box--housekeeping" style={{ padding: "0.85rem 1rem" }}>
                <div className="service-box__icon-wrap" style={{ width: "38px", height: "38px", display: "flex", alignItems: "center", justifyContent: "center" }}><SprayCan size={18} /></div>
                <div className="service-box__content">
                  <span className="service-box__title" style={{ fontSize: "0.9rem" }}>Housekeeping</span>
                  <span className="service-box__status" style={{ fontSize: "0.75rem" }}>5 Rooms Pending</span>
                </div>
              </div>

              <div className="service-box service-box--restaurant" style={{ padding: "0.85rem 1rem" }}>
                <div className="service-box__icon-wrap" style={{ width: "38px", height: "38px", display: "flex", alignItems: "center", justifyContent: "center" }}><Wine size={18} /></div>
                <div className="service-box__content">
                  <span className="service-box__title" style={{ fontSize: "0.9rem" }}>Restaurant</span>
                  <span className="service-box__status" style={{ fontSize: "0.75rem" }}>12 Reservations</span>
                </div>
              </div>

              <div className="service-box service-box--spa" style={{ padding: "0.85rem 1rem" }}>
                <div className="service-box__icon-wrap" style={{ width: "38px", height: "38px", display: "flex", alignItems: "center", justifyContent: "center" }}><Flower2 size={18} /></div>
                <div className="service-box__content">
                  <span className="service-box__title" style={{ fontSize: "0.9rem" }}>Spa & Wellness</span>
                  <span className="service-box__status" style={{ fontSize: "0.75rem" }}>3 Sessions Today</span>
                </div>
              </div>
            </div>
          </div>
        </section>

      </div>

      {/* Interactive Financial Analytics & Revenue Charts */}
      <section className="dashboard__revenue-section" style={{ marginBottom: "2rem" }}>
        <div className="dashboard-card" style={{ padding: "1.5rem" }}>
          {/* Header & Month Filter Controls */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem", borderBottom: "1px solid #f1f5f9", paddingBottom: "1rem" }}>
            <div>
              <h2 style={{ fontSize: "1.25rem", fontWeight: "700", color: "#1e293b", margin: 0, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <BarChart2 size={20} style={{ color: "#4f46e5" }} /> Revenue Overview & Financial Analytics
              </h2>
              <p style={{ margin: "4px 0 0 0", fontSize: "0.825rem", color: "#64748b" }}>
                Track daily revenue performance and cumulative financial growth month by month
              </p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <span style={{ fontSize: "0.85rem", fontWeight: "600", color: "#475569" }}>Select Month:</span>
              <select
                value={selectedMonthYear}
                onChange={(e) => setSelectedMonthYear(e.target.value)}
                style={{
                  padding: "0.5rem 1rem",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  background: "#ffffff",
                  fontSize: "0.875rem",
                  fontWeight: "600",
                  color: "#0f172a",
                  cursor: "pointer",
                  boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                  outline: "none",
                }}
              >
                {monthOptions.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Month Summary Bar */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
            <div style={{ background: "#f8fafc", padding: "1rem", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
              <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", textTransform: "uppercase" }}>Total Monthly Revenue</span>
              <h3 style={{ margin: "4px 0 0 0", fontSize: "1.35rem", fontWeight: "800", color: "#b8860b" }}>
                ₹{totalMonthlyRevenue.toLocaleString("en-IN")}
              </h3>
            </div>
            <div style={{ background: "#f8fafc", padding: "1rem", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
              <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", textTransform: "uppercase" }}>Active Bookings</span>
              <h3 style={{ margin: "4px 0 0 0", fontSize: "1.35rem", fontWeight: "800", color: "#2563eb" }}>
                {totalMonthlyBookings} Bookings
              </h3>
            </div>
            <div style={{ background: "#f8fafc", padding: "1rem", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
              <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "600", textTransform: "uppercase" }}>Average Daily Revenue</span>
              <h3 style={{ margin: "4px 0 0 0", fontSize: "1.35rem", fontWeight: "800", color: "#16a34a" }}>
                ₹{(selectedMonthDays.length > 0 ? Math.round(totalMonthlyRevenue / selectedMonthDays.length) : 0).toLocaleString("en-IN")}
              </h3>
            </div>
          </div>

          {/* Charts Container */}
          {hasMonthData ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(450px, 1fr))", gap: "1.5rem" }}>
              {/* 1. Daily Revenue Overview Bar Chart */}
              <div style={{ background: "#ffffff", padding: "1.25rem", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 2px 4px rgba(0,0,0,0.02)" }}>
                <h3 style={{ fontSize: "1rem", fontWeight: "700", color: "#1e293b", marginBottom: "0.25rem" }}>
                  Daily Revenue Overview
                </h3>
                <p style={{ fontSize: "0.775rem", color: "#64748b", margin: "0 0 1rem 0" }}>
                  Daily collected room revenue for {selectedMonthLabel}
                </p>
                <RevenueChart data={monthlyRevenueChartData} />
              </div>

              {/* 2. Cumulative Revenue Trend Area Chart */}
              <div style={{ background: "#ffffff", padding: "1.25rem", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 2px 4px rgba(0,0,0,0.02)" }}>
                <h3 style={{ fontSize: "1rem", fontWeight: "700", color: "#1e293b", marginBottom: "0.25rem" }}>
                  Cumulative Revenue Trend
                </h3>
                <p style={{ fontSize: "0.775rem", color: "#64748b", margin: "0 0 1rem 0" }}>
                  Accumulated income trajectory over the days of {selectedMonthLabel}
                </p>
                <CumulativeAreaChart data={cumulativeRevenueChartData} />
              </div>
            </div>
          ) : (
            /* Blank state when month has no reservation revenue data */
            <div
              style={{
                textAlign: "center",
                padding: "3.5rem 1.5rem",
                background: "#fafafa",
                borderRadius: "12px",
                border: "2px dashed #e2e8f0",
                color: "#64748b",
              }}
            >
              <div style={{ fontSize: "2rem", marginBottom: "0.5rem", color: "#94a3b8" }}><CalendarDays size={40} /></div>
              <h3 style={{ margin: "0 0 0.5rem 0", color: "#334155", fontSize: "1.1rem", fontWeight: "700" }}>
                No Revenue Data Available for {selectedMonthLabel}
              </h3>
              <p style={{ margin: 0, fontSize: "0.875rem", color: "#94a3b8" }}>
                There are no recorded room bookings or check-ins during this selected month.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Main Room Overview Section */}
      <section className="dashboard__room-overview-section">
        <div className="dashboard-card">
          <div className="dashboard-card__head">
            <div>
              <h2>Rooms Overview (Database Inventory)</h2>
              <p className="dashboard-card__subtext">
                Real-time status board across all database room categories
              </p>
            </div>

            <div className="dashboard__filter-bar">
              <Filter size={16} className="filter-icon" />
              <button
                type="button"
                className={`filter-btn ${filter === "all" ? "is-active" : ""}`}
                onClick={() => setFilter("all")}
              >
                All ({totalRooms})
              </button>
              <button
                type="button"
                className={`filter-btn filter-btn--available ${filter === "available" ? "is-active" : ""}`}
                onClick={() => setFilter("available")}
              >
                Available ({availableCount})
              </button>
              <button
                type="button"
                className={`filter-btn filter-btn--occupied ${filter === "occupied" ? "is-active" : ""}`}
                onClick={() => setFilter("occupied")}
              >
                Occupied ({occupiedCount})
              </button>
              <button
                type="button"
                className={`filter-btn filter-btn--cleaning ${filter === "cleaning" ? "is-active" : ""}`}
                onClick={() => setFilter("cleaning")}
              >
                Cleaning / Maint ({cleaningCount})
              </button>
            </div>
          </div>

          {/* Metric Summary Pill Banner */}
          <div className="dashboard__metrics-pills">
            <div className="metric-pill metric-pill--total">
              <BedDouble size={18} />
              <div>
                <span className="metric-val">{totalRooms}</span>
                <span className="metric-lbl">Total Rooms</span>
              </div>
            </div>
            <div className="metric-pill metric-pill--available">
              <CheckCircle2 size={18} />
              <div>
                <span className="metric-val">{availableCount}</span>
                <span className="metric-lbl">Ready for Check-in</span>
              </div>
            </div>
            <div className="metric-pill metric-pill--occupied">
              <AlertCircle size={18} />
              <div>
                <span className="metric-val">{occupiedCount}</span>
                <span className="metric-lbl">Guests In-House</span>
              </div>
            </div>
            <div className="metric-pill metric-pill--cleaning">
              <Sparkles size={18} />
              <div>
                <span className="metric-val">{cleaningCount}</span>
                <span className="metric-lbl">Under Maintenance</span>
              </div>
            </div>
          </div>

          {/* Category Cards Grid */}
          <div className="dashboard__categories-grid">
            {activeCategories.map((cat) => {
              const filteredRooms =
                filter === "all" ? cat.rooms : cat.rooms.filter((r) => r.status === filter);

              let CategoryIcon = BedDouble;
              const cName = (cat.name || "").toLowerCase();
              if (cName.includes("deluxe") || cName.includes("suite") || cName.includes("ocean")) {
                CategoryIcon = Crown;
              } else if (cName.includes("standard")) {
                CategoryIcon = Bed;
              } else if (cName.includes("double") || cName.includes("family")) {
                CategoryIcon = BedDouble;
              }

              return (
                <div key={cat.id} className="overview-category-card">
                  <div className="overview-category-card__header">
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <CategoryIcon size={24} style={{ color: "var(--brass-500, #b8860b)" }} />
                      <div>
                        <h2>{cat.name}</h2>
                        <span className="overview-category-card__sub">
                          {cat.rooms.length} Rooms Total {cat.rate ? `• ₹${cat.rate}/night` : ''}
                        </span>
                      </div>
                    </div>
                    <div className="overview-category-card__tags">
                      <span className="mini-tag mini-tag--ok">
                        {cat.rooms.filter((r) => r.status === "available").length} Avail
                      </span>
                      <span className="mini-tag mini-tag--danger">
                        {cat.rooms.filter((r) => r.status === "occupied").length} Occ
                      </span>
                      <span className="mini-tag mini-tag--warn">
                        {cat.rooms.filter((r) => r.status === "cleaning").length} Maint
                      </span>
                    </div>
                  </div>

                  <div className="overview-category-card__grid">
                    {filteredRooms.length > 0 ? (
                      filteredRooms.map((room) => (
                        <RoomKeyBadge
                          key={room.number}
                          number={room.number}
                          status={room.status}
                          icon={CategoryIcon}
                        />
                      ))
                    ) : (
                      <p style={{ color: "#94a3b8", fontSize: "13px", padding: "12px 0", margin: 0 }}>
                        No rooms match the "{filter}" filter in this category.
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}





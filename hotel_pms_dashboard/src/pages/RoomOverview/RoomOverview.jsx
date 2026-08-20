import { useState, useEffect } from "react";
import {
  BedDouble,
  Bed,
  Crown,
  Filter,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  RefreshCw,
  Layers,
  Radio,
} from "lucide-react";
import PageHeader from "../../components/PageHeader/PageHeader";
import "../Dashboard/Dashboard.css";
import "./RoomOverview.css";

function RoomKeyBadge({ number, status, icon: IconComponent }) {
  const getBadgeClass = () => {
    switch (status) {
      case "available":
        return "room-key-badge--ok";
      case "occupied":
        return "room-key-badge--danger";
      case "cleaning":
      case "maintenance":
        return "room-key-badge--warn";
      default:
        return "room-key-badge--muted";
    }
  };

  const getStatusLabel = () => {
    switch (status) {
      case "available":
        return "Available";
      case "occupied":
        return "Occupied";
      case "cleaning":
      case "maintenance":
        return "Cleaning";
      default:
        return status;
    }
  };

  return (
    <div className={`room-key-badge ${getBadgeClass()}`}>
      <div className="room-key-badge__top">
        <span className="room-key-badge__number">R-{number}</span>
        {IconComponent && <IconComponent size={14} className="room-key-badge__icon" />}
      </div>
      <span className="room-key-badge__status">{getStatusLabel()}</span>
    </div>
  );
}

export default function RoomOverview() {
  const [categories, setCategories] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [catRes, roomRes] = await Promise.all([
        fetch("http://127.0.0.1:8000/api/room-categories/"),
        fetch("http://127.0.0.1:8000/api/rooms/"),
      ]);

      let catData = [];
      let roomData = [];

      if (catRes.ok) {
        catData = await catRes.json();
      }
      if (roomRes.ok) {
        roomData = await roomRes.json();
      }

      setCategories(catData);
      setRooms(roomData);
    } catch (err) {
      console.error("Error fetching room overview data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Process data for overview board
  const processedCategories = categories.map((cat) => {
    const catRooms = rooms.filter((r) => String(r.room_category) === String(cat.id));
    return {
      id: cat.id,
      name: cat.category_name,
      rate: cat.base_nightly_rate,
      rooms: catRooms.map((rm) => ({
        number: rm.room_number,
        status: (rm.status || "AVAILABLE").toLowerCase() === "available"
          ? "available"
          : (rm.status || "").toLowerCase() === "occupied"
            ? "occupied"
            : "cleaning",
      })),
    };
  });

  const totalRooms = rooms.length;
  const availableCount = rooms.filter((r) => (r.status || "").toLowerCase() === "available").length;
  const occupiedCount = rooms.filter((r) => (r.status || "").toLowerCase() === "occupied").length;
  const cleaningCount = rooms.filter(
    (r) => ["maintenance", "out_of_service"].includes((r.status || "").toLowerCase())
  ).length;

  return (
    <div className="page-shell room-overview-page">
      <div className="room-overview-header-bar">
        <PageHeader
          title="Hotels Room Live Overview"
          subtitle="Real-time room allocation, housekeeping status board, and category availability matrix."
          icon={Layers}
        />
        <button
          type="button"
          className="refresh-board-btn"
          onClick={fetchData}
          title="Refresh Board"
        >
          <RefreshCw size={15} className={loading ? "spin" : ""} /> Refresh Status Board
        </button>
      </div>

      <div className="card overview-board-card">
        <div className="dashboard-card__head" style={{ marginBottom: "20px" }}>
          <div>
            <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#0f172a", margin: 0 }}>
              Live Rooms Overview Board
            </h2>
            <p style={{ margin: "4px 0 0 0", color: "#64748b", fontSize: "13px" }}>
              Filter by operational status across all active hotel room categories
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
        <div className="dashboard__metrics-pills" style={{ marginBottom: "24px" }}>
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
          {loading ? (
            <div style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
              Loading Live Room Overview Board...
            </div>
          ) : processedCategories.length > 0 ? (
            processedCategories.map((cat) => {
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
                      <CategoryIcon size={24} style={{ color: "#b8860b" }} />
                      <div>
                        <h2>{cat.name}</h2>
                        <span className="overview-category-card__sub">
                          {cat.rooms.length} Rooms Total {cat.rate ? `• ₹${cat.rate}/night` : ""}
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
            })
          ) : (
            <div style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
              No room categories registered.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import AppLayout from "./layouts/AppLayout";
import Login from "./pages/Login/Login";
import Dashboard from "./pages/Dashboard/Dashboard";
import Rooms from "./pages/Rooms/Rooms";
import Reservations from "./pages/Reservations/Reservations";
import Guests from "./pages/Guests/Guests";
import RoomTypes from "./pages/RoomTypes/RoomTypes";
import Staffs from "./pages/Staffs/Staffs";
import Roles from "./pages/Roles/Roles";
import Reports from "./pages/Reports/Reports";
import Expenses from "./pages/Expenses/Expenses";
import Settings from "./pages/Settings/Settings";
import RoomOverview from "./pages/RoomOverview/RoomOverview";
import { reservations as initialReservations } from "./data/reservations";
import { roomTypes as initialRoomTypes } from "./data/rooms";
import { roles as initialRoles } from "./data/roles";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem("pms_auth") === "true";
  });
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem("pms_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [activeKey, setActiveKey] = useState(() => {
    return localStorage.getItem("pms_activeKey") || "dashboard";
  });
  const [reservationsList, setReservationsList] = useState(initialReservations);
  const [roomTypesList, setRoomTypesList] = useState(initialRoomTypes);
  const [rolesList, setRolesList] = useState(initialRoles);

  useEffect(() => {
    if (isAuthenticated) {
      localStorage.setItem("pms_activeKey", activeKey);
    }
  }, [activeKey, isAuthenticated]);

  const handleLoginSuccess = (userData) => {
    setCurrentUser(userData);
    setIsAuthenticated(true);
    setActiveKey("dashboard");
    localStorage.setItem("pms_auth", "true");
    localStorage.setItem("pms_user", JSON.stringify(userData));
    localStorage.setItem("pms_activeKey", "dashboard");
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    localStorage.removeItem("pms_auth");
    localStorage.removeItem("pms_user");
    localStorage.removeItem("pms_activeKey");
  };

  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  const renderPage = () => {
    switch (activeKey) {
      case "dashboard":
        return (
          <Dashboard
            reservationsList={reservationsList}
            roomTypesList={roomTypesList}
            onNavigate={setActiveKey}
          />
        );
      case "room-overview":
        return <RoomOverview />;
      case "rooms":
        return <Rooms roomTypesList={roomTypesList} setRoomTypesList={setRoomTypesList} />;
      case "reservations":
        return (
          <Reservations
            reservationsList={reservationsList}
            setReservationsList={setReservationsList}
            roomTypesList={roomTypesList}
          />
        );
      case "guests":
        return <Guests reservationsList={reservationsList} />;
      case "room-types":
        return <RoomTypes roomTypesList={roomTypesList} setRoomTypesList={setRoomTypesList} />;
      case "staffs":
        return <Staffs rolesList={rolesList} />;
      case "roles":
        return <Roles rolesList={rolesList} setRolesList={setRolesList} />;
      case "reports":
        return <Reports reservationsList={reservationsList} />;
      case "expenses":
        return <Expenses />;
      case "settings":
        return <Settings />;
      default:
        return (
          <div className="page-shell">
            <h1>Page coming soon</h1>
          </div>
        );
    }
  };

  return (
    <AppLayout activeKey={activeKey} onNavigate={setActiveKey} onLogout={handleLogout}>
      {renderPage()}
    </AppLayout>
  );
}

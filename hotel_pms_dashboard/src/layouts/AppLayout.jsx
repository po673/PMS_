import Sidebar from "../components/Sidebar/Sidebar";
import "./AppLayout.css";

// The shared shell every page renders inside: sidebar + scrollable
// content area. Pages after Dashboard (Rooms, Reservations, etc.)
// will slot into <main> the same way as more of the PMS is built out.
export default function AppLayout({ activeKey, onNavigate, onLogout, children }) {
  return (
    <div className="app-layout">
      <Sidebar activeKey={activeKey} onNavigate={onNavigate} onLogout={onLogout} />
      <main className="app-layout__content">{children}</main>
    </div>
  );
}

import { useState } from "react";
import {
  LayoutDashboard,
  Grid,
  BedDouble,
  CalendarCheck2,
  Users,
  Tag,
  Contact,
  ShieldCheck,
  BarChart3,
  Receipt,
  Settings,
  User,
  ChevronsLeft,
  KeyRound,
  LogOut,
} from "lucide-react";
import { navSections } from "../../data/navigation";
import "./Sidebar.css";

// Maps the icon name strings stored in data/navigation.js to components,
// so navigation.js stays framework-agnostic.
const ICONS = {
  LayoutDashboard,
  Grid,
  BedDouble,
  CalendarCheck2,
  Users,
  Tag,
  Contact,
  ShieldCheck,
  BarChart3,
  Receipt,
  Settings,
  User,
};

export default function Sidebar({ activeKey = "dashboard", onNavigate, onLogout }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`sidebar ${collapsed ? "sidebar--collapsed" : ""}`}>
      <div className="sidebar__brand">
        <span className="sidebar__mark">
          <KeyRound size={18} strokeWidth={2.25} />
        </span>
        {!collapsed && (
          <span className="sidebar__brand-text">
            <span className="sidebar__brand-name">Meridian</span>
            <span className="sidebar__brand-sub">Grand Palace Resort</span>
          </span>
        )}
      </div>

      <nav className="sidebar__nav">
        {navSections.map((section, i) => (
          <div className="sidebar__section" key={i}>
            {section.label && !collapsed && (
              <p className="sidebar__section-label">{section.label}</p>
            )}
            <ul className="sidebar__list">
              {section.items.map((item) => {
                const Icon = ICONS[item.icon];
                const isActive = item.key === activeKey;
                return (
                  <li key={item.key}>
                    <button
                      type="button"
                      className={`sidebar__item ${isActive ? "sidebar__item--active" : ""}`}
                      onClick={() => onNavigate?.(item.key)}
                      title={collapsed ? item.label : undefined}
                    >
                      <span className="sidebar__indicator" aria-hidden="true" />
                      <span className="sidebar__icon">
                        <Icon size={18} strokeWidth={2} />
                      </span>
                      {!collapsed && <span className="sidebar__label">{item.label}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div style={{ padding: "0 12px 8px 12px", textAlign: "center" }}>
        <button
          type="button"
          className="sidebar__item"
          style={{ width: "100%", color: "#ef4444", background: "rgba(245, 242, 236, 0.03)", color: "rgba(245, 242, 236, 0.55)", display: "flex", justifyContent: "center", alignItems: "center" }}
          onClick={onLogout}
          title={collapsed ? "Sign Out" : undefined}
        >
          <span className="sidebar__icon">
            <LogOut size={18} strokeWidth={2} />
          </span>
          {!collapsed && <span className="sidebar__label">Sign Out</span>}
        </button>
      </div>

      <button
        type="button"
        className="sidebar__collapse-btn"
        onClick={() => setCollapsed((c) => !c)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        <ChevronsLeft
          size={16}
          strokeWidth={2.25}
          style={{ transform: collapsed ? "rotate(180deg)" : "none" }}
        />
        {!collapsed && <span>Collapse</span>}
      </button>
    </aside>
  );
}

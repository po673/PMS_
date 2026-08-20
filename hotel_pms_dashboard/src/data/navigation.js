// Sidebar navigation config. Icon names map to lucide-react components,
// resolved inside Sidebar.jsx (keeps this file framework-agnostic).

export const navSections = [
  {
    items: [
      { key: "dashboard", label: "Dashboard", icon: "LayoutDashboard" },

      { key: "reservations", label: "Reservations", icon: "CalendarCheck2" },
      { key: "guests", label: "Guests", icon: "Users" },
      { key: "rooms", label: "Rooms", icon: "BedDouble" },
      { key: "room-overview", label: "Room Overview", icon: "Grid" },
      { key: "room-types", label: "Room Types", icon: "Tag" },
    ],
  },
  // {
  //   label: "Team",
  //   items: [
  //     { key: "staffs", label: "Staffs", icon: "Contact" },
  //     { key: "roles", label: "Roles", icon: "ShieldCheck" },
  //   ],
  // },
  {
    label: "Insights",
    items: [
      { key: "reports", label: "Reports", icon: "BarChart3" },
    ],
  },
  {
    items: [{ key: "settings", label: "Profile", icon: "User" }],
  },
];

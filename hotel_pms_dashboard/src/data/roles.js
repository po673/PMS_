export const roles = [
  {
    title: "Front Desk",
    department: "Reception",
    description: "Handles arrivals, departures, payments and room allocation.",
    permissions: ["Manage Reservations", "Guest Check-in", "Guest Check-out", "Payments", "Invoices"]
  },
  {
    title: "Housekeeping",
    department: "Operations",
    description: "Maintains room readiness and cleanliness across all floors.",
    permissions: ["Clean Rooms", "Laundry", "Room Inspection", "Update Cleaning Status"]
  },
  {
    title: "Manager",
    department: "Leadership",
    description: "Oversees all property operations, audits and strategic planning.",
    permissions: ["Staff Oversight", "Reports", "Expense Review", "Settings"]
  }
];

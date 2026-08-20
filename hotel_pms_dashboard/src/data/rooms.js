// Dummy room inventory data.
// status: "available" | "occupied" | "cleaning"

export const roomTypes = [
  {
    id: "standard",
    name: "Standard Rooms",
    rooms: [
      { number: "101", status: "available", guest: "Vacant" },
      { number: "102", status: "occupied", guest: "Rajesh K." },
      { number: "103", status: "cleaning", guest: "Housekeeping" },

    ],
  },
  {
    id: "deluxe-ac",
    name: "Deluxe AC Rooms",
    rooms: [
      { number: "201", status: "occupied", guest: "Michael B." },
      { number: "202", status: "occupied", guest: "Priya M." },
      { number: "203", status: "available", guest: "Vacant" },

    ],
  },
  {
    id: "double",
    name: "Double Rooms",
    rooms: [
      { number: "301", status: "available", guest: "Vacant" },
      { number: "302", status: "cleaning", guest: "Housekeeping" },
      { number: "303", status: "occupied", guest: "Sarah T." },

    ],
  },
];

export const roomStatusSummary = [
  { label: "Available", value: 5, color: "var(--ok-500)" },
  { label: "Occupied", value: 5, color: "var(--danger-500)" },
  { label: "Cleaning", value: 2, color: "var(--warn-500)" },
];

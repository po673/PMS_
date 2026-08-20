import { Bed, BedDouble, Crown } from "lucide-react";
import "./RoomKeyBadge.css";

// The signature motif of the app: every room is represented as a
// brass-ringed key tag, the way a physical room key fob looks at
// the front desk pegboard. Color communicates status.
const STATUS_META = {
  available: { label: "Available", className: "key-tag--available" },
  occupied: { label: "Occupied", className: "key-tag--occupied" },
  cleaning: { label: "Cleaning", className: "key-tag--cleaning" },
};

export default function RoomKeyBadge({ number, status, icon: Icon = BedDouble, showIcon = true, onClick }) {
  const meta = STATUS_META[status] ?? STATUS_META.available;

  return (
    <button
      type="button"
      className={`key-tag ${meta.className}`}
      onClick={onClick}
      title={`Room ${number} — ${meta.label}`}
    >
      <span className="key-tag__ring" aria-hidden="true" />
      <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>

        <span className="key-tag__number">{number}</span>
      </div>
      <span className="key-tag__status">{meta.label}</span>
    </button>
  );
}

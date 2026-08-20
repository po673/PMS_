import "./StatusBadge.css";

export default function StatusBadge({ status, tone = "default" }) {
  const value = typeof status === "string" ? status : "Active";
  return <span className={`status-badge status-badge--${tone}`}>{value}</span>;
}

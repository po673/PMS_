import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import "./StatCard.css";

export default function StatCard({ icon: Icon, label, value, subtext, trend, tone = "brass", details }) {
  const isPositive = trend?.direction !== "down";

  return (
    <div className={`stat-card stat-card--${tone}`}>
      <div className="stat-card__top">
        <span className="stat-card__icon">
          <Icon size={20} strokeWidth={2} />
        </span>
        {trend && (
          <span className={`stat-card__trend ${isPositive ? "is-up" : "is-down"}`}>
            {trend.value}
          </span>
        )}
      </div>

      <div className="stat-card__body">
        <h3 className="stat-card__value">{value}</h3>
        <p className="stat-card__label">{label}</p>

        {subtext && <p className="stat-card__subtext">{subtext}</p>}

        {details && details.length > 0 && (
          <div className="stat-card__details-row">
            {details.map((d, i) => (
              <div key={i} className={`detail-pill detail-pill--${d.type || "default"}`}>
                <span className="detail-pill__label">{d.label}</span>
                <span className="detail-pill__val">{d.value}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import "./RoomStatusPie.css";

export default function RoomStatusPie({ data }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="room-status-pie">
      <div className="room-status-pie__chart">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="label"
              innerRadius={62}
              outerRadius={88}
              paddingAngle={3}
              stroke="none"
            >
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [`${value} rooms`, name]}
              contentStyle={{
                borderRadius: 8,
                border: "1px solid var(--porcelain-200)",
                fontFamily: "var(--font-body)",
                fontSize: 13,
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="room-status-pie__center">
          <span className="room-status-pie__total">{total}</span>
          <span className="room-status-pie__total-label">Rooms</span>
        </div>
      </div>

      <ul className="room-status-pie__legend">
        {data.map((entry) => (
          <li key={entry.label}>
            <span className="room-status-pie__dot" style={{ background: entry.color }} />
            <span className="room-status-pie__legend-label">{entry.label}</span>
            <span className="room-status-pie__legend-value">
              {entry.value} · {Math.round((entry.value / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

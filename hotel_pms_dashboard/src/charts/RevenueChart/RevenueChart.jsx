import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import "./RevenueChart.css";

export default function RevenueChart({ data }) {
  return (
    <div className="revenue-chart">
      <ResponsiveContainer width="100%" height={280}>
        <ComposedChart data={data} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--porcelain-200)" vertical={false} strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "var(--ink-soft)", fontFamily: "var(--font-body)" }}
            axisLine={{ stroke: "var(--porcelain-200)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "var(--ink-faint)", fontFamily: "var(--font-mono)" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `₹${v / 1000}k`}
          />
          <Tooltip
            formatter={(value, name) =>
              name === "revenue"
                ? [`₹${value.toLocaleString("en-IN")}`, "Daily Revenue"]
                : [value, "Rooms Booked"]
            }
            contentStyle={{
              borderRadius: 8,
              border: "1px solid var(--porcelain-200)",
              fontFamily: "var(--font-body)",
              fontSize: 13,
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            }}
          />
          <Bar dataKey="revenue" fill="var(--brass-500)" radius={[4, 4, 0, 0]} barSize={22} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

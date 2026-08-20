import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function CumulativeAreaChart({ data }) {
  return (
    <div style={{ width: "100%", height: 320, marginTop: 16 }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="cumulativeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--brass-500)" stopOpacity={0.4} />
              <stop offset="95%" stopColor="var(--brass-500)" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--porcelain-200)" vertical={false} />
          <XAxis
            dataKey="day"
            tick={{ fontSize: 11, fill: "var(--ink-soft)", fontFamily: "var(--font-body)" }}
            axisLine={{ stroke: "var(--porcelain-200)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "var(--ink-faint)", fontFamily: "var(--font-mono)" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `₹${v / 100000}L`}
          />
          <Tooltip
            formatter={(value, name) =>
              name === "cumulative"
                ? [`₹${value.toLocaleString("en-IN")}`, "Cumulative Total"]
                : [`₹${value.toLocaleString("en-IN")}`, "Daily Income"]
            }
            contentStyle={{
              borderRadius: 8,
              border: "1px solid var(--porcelain-200)",
              fontFamily: "var(--font-body)",
              fontSize: 13,
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            }}
          />
          <Area
            type="monotone"
            dataKey="cumulative"
            stroke="var(--brass-500)"
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#cumulativeGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

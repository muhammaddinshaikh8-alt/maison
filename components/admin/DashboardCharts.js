"use client";

import { useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const fmt = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}k` : String(Math.round(n)));

export default function DashboardCharts({ months, days, symbol }) {
  const [range, setRange] = useState("days");
  const data = range === "days" ? days : months;
  const empty = data.every((d) => d.revenue === 0);
  return (
    <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
      <section className="admin-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl">Revenue</h2>
          <div className="flex border border-beige text-xs">
            {[["days", "30 days"], ["months", "12 months"]].map(([k, l]) => (
              <button key={k} onClick={() => setRange(k)} aria-pressed={range === k} className={`px-3 py-1.5 ${range === k ? "bg-espresso text-ivory" : ""}`}>{l}</button>
            ))}
          </div>
        </div>
        {empty ? <p className="py-24 text-center text-taupe">No revenue recorded in this period yet.</p> : (
          <div className="h-72" role="img" aria-label="Revenue chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ left: 0, right: 8, top: 8 }}>
                <defs><linearGradient id="rev" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#C4AD91" stopOpacity={0.5} /><stop offset="100%" stopColor="#C4AD91" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid stroke="#E9E2D9" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#81786F" }} tickLine={false} axisLine={false} interval={range === "days" ? 4 : 0} />
                <YAxis tickFormatter={fmt} tick={{ fontSize: 11, fill: "#81786F" }} tickLine={false} axisLine={false} width={44} />
                <Tooltip formatter={(v) => [`${symbol} ${Math.round(v).toLocaleString()}`, "Revenue"]} contentStyle={{ borderRadius: 4, border: "1px solid #E9E2D9", fontSize: 13 }} />
                <Area type="monotone" dataKey="revenue" stroke="#302820" strokeWidth={1.8} fill="url(#rev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
      <section className="admin-card p-5">
        <h2 className="mb-4 text-2xl">Monthly orders</h2>
        {months.every((m) => m.orders === 0) ? <p className="py-24 text-center text-taupe">No orders yet.</p> : (
          <div className="h-72" role="img" aria-label="Monthly orders chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={months} margin={{ left: 0, right: 8, top: 8 }}>
                <CartesianGrid stroke="#E9E2D9" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#81786F" }} tickLine={false} axisLine={false} interval={1} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#81786F" }} tickLine={false} axisLine={false} width={28} />
                <Tooltip formatter={(v) => [v, "Orders"]} contentStyle={{ borderRadius: 4, border: "1px solid #E9E2D9", fontSize: 13 }} />
                <Bar dataKey="orders" fill="#302820" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </div>
  );
}

"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function rupees(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function SalesCharts({
  series,
  categories,
}: {
  series: { label: string; revenue: number; orders: number }[];
  categories: { name: string; revenue: number }[];
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="border bg-card p-4 lg:col-span-3">
        <p className="text-xs tracking-[0.16em] uppercase text-muted-foreground">Revenue</p>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.15} />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => rupees(Number(value))} />
              <Area dataKey="revenue" stroke="currentColor" fill="currentColor" fillOpacity={0.15} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="border bg-card p-4 lg:col-span-2">
        <p className="text-xs tracking-[0.16em] uppercase text-muted-foreground">By category</p>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categories}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.15} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => rupees(Number(value))} />
              <Bar dataKey="revenue" fill="currentColor" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

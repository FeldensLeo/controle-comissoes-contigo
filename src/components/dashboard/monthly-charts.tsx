"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MonthlyChartPoint } from "@/types/database";
import { formatCurrency } from "@/lib/format";

export function MonthlyCharts({ data }: { data: MonthlyChartPoint[] }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="h-72 w-full">
        <p className="mb-3 text-sm font-medium">Vendas mensais</p>
        <ResponsiveContainer width="100%" height="90%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip
              formatter={(value) => formatCurrency(Number(value ?? 0))}
            />
            <Bar dataKey="sales" name="Vendas" fill="#BD0003" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="h-72 w-full">
        <p className="mb-3 text-sm font-medium">Lucro e compras</p>
        <ResponsiveContainer width="100%" height="90%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip
              formatter={(value) => formatCurrency(Number(value ?? 0))}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="profit"
              name="Lucro bruto"
              stroke="#BD0003"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="purchases"
              name="Compras"
              stroke="#64748b"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

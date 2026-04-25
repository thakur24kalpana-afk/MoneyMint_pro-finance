"use client";
import { useEffect, useState } from "react";
import {
  AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

interface ChartData { month: string; income: number; expense: number; savings: number; }
interface CategoryData { name: string; value: number; fill: string; }
interface ChartsProps {
  chartData: ChartData[];
  categoryData: CategoryData[];
  income: number;
  expense: number;
  formatCurrency: (v: number) => string;
}
interface PieLabelProps {
  cx?: number; cy?: number; midAngle?: number;
  innerRadius?: number; outerRadius?: number; percent?: number; name?: string;
}

const R = Math.PI / 180;

function BreakdownLabel({ cx=0,cy=0,midAngle=0,innerRadius=0,outerRadius=0,percent=0 }: PieLabelProps) {
  if (percent < 0.05) return null;
  const radius = innerRadius + (outerRadius - innerRadius) * 1.38;
  const x = cx + radius * Math.cos(-midAngle * R);
  const y = cy + radius * Math.sin(-midAngle * R);
  return (
    <text x={x} y={y} fill="#94a3b8" textAnchor={x > cx ? "start" : "end"} dominantBaseline="central" fontSize={11}>
      {`${(percent*100).toFixed(0)}%`}
    </text>
  );
}

const RatioLabel = ({ name="", percent=0 }: PieLabelProps): string | null =>
  percent < 0.05 ? null : `${name} ${(percent*100).toFixed(0)}%`;

export default function Charts({ chartData, categoryData, income, expense, formatCurrency }: ChartsProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const fmt = (v: number | string | Array<number|string>): [string,string] => {
    const n = typeof v === "number" ? v : parseFloat(String(Array.isArray(v) ? v[0] : v));
    return [isNaN(n) ? "₹0" : formatCurrency(n), ""];
  };

  const hasChart = chartData.length > 0 && chartData.some(d => d.income > 0 || d.expense > 0);
  const hasCat   = categoryData.length > 0 && categoryData.some(d => d.value > 0);

  const tip = {
    backgroundColor: "#0f172a",
    border: "1px solid #475569",
    borderRadius: "8px",
    color: "#f1f5f9",
    fontSize: "13px",
  };

  const Spinner = () => (
    <div className="h-80 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"/>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

      {/* ── Monthly Trend ── */}
      <div className="bg-slate-800/80 rounded-2xl p-6 border border-slate-700">
        <h3 className="text-lg font-semibold mb-4 text-white">Monthly Trend</h3>

        {!mounted ? <Spinner /> : !hasChart ? (
          <div className="h-80 flex items-center justify-center text-gray-400 text-center">
            <div>
              <div className="text-4xl mb-2">📊</div>
              <p className="font-medium">No data yet</p>
              <p className="text-sm text-gray-500 mt-1">Add transactions to see your trend</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div style={{ width: "100%", height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <XAxis
                    dataKey="month"
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    tickLine={false}
                    axisLine={{ stroke: "#475569" }}
                    stroke="#475569"
                  />
                  <YAxis
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    stroke="#475569"
                    width={56}
                    tickFormatter={(v: number) => v >= 1000 ? `₹${(v/1000).toFixed(0)}k` : `₹${v}`}
                  />
                  <Tooltip contentStyle={tip} labelStyle={{ color: "#94a3b8" }} formatter={fmt as never} />
                  <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8", paddingTop: 8 }} />
                  <Area
                    type="monotone"
                    dataKey="income"
                    name="Income"
                    stroke="#10b981"
                    strokeWidth={3}
                    fill="#10b981"
                    fillOpacity={0.35}
                    dot={false}
                    activeDot={{ r: 6, fill: "#10b981", stroke: "#0f172a", strokeWidth: 2 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="expense"
                    name="Expense"
                    stroke="#ef4444"
                    strokeWidth={3}
                    fill="#ef4444"
                    fillOpacity={0.35}
                    dot={false}
                    activeDot={{ r: 6, fill: "#ef4444", stroke: "#0f172a", strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Income vs Expense ratio */}
            <div className="border-t border-slate-700 pt-4">
              <p className="text-sm text-gray-400 mb-3">Income vs Expense Ratio</p>
              <div style={{ width: "100%", height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: "Income",  value: income  > 0 ? income  : 0.001 },
                        { name: "Expense", value: expense > 0 ? expense : 0.001 },
                      ]}
                      cx="50%" cy="50%"
                      innerRadius={45} outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                      label={RatioLabel}
                      labelLine={false}
                      strokeWidth={0}
                    >
                      <Cell fill="#10b981" />
                      <Cell fill="#ef4444" />
                    </Pie>
                    <Tooltip contentStyle={tip} formatter={fmt as never} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Expense Breakdown ── */}
      <div className="bg-slate-800/80 rounded-2xl p-6 border border-slate-700">
        <h3 className="text-lg font-semibold mb-4 text-white">Expense Breakdown</h3>

        {!mounted ? <Spinner /> : !hasCat ? (
          <div className="h-80 flex items-center justify-center text-gray-400 text-center">
            <div>
              <div className="text-4xl mb-2">🍩</div>
              <p className="font-medium">No expenses yet</p>
              <p className="text-sm text-gray-500 mt-1">Add expense transactions to see breakdown</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div style={{ width: "100%", height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%" cy="50%"
                    innerRadius={65} outerRadius={105}
                    paddingAngle={3}
                    dataKey="value"
                    label={BreakdownLabel}
                    labelLine={false}
                    strokeWidth={0}
                  >
                    {categoryData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                  </Pie>
                  <Tooltip contentStyle={tip} formatter={fmt as never} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="border-t border-slate-700 pt-4">
              <p className="text-sm text-gray-400 mb-3">Top Categories</p>
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {[...categoryData].sort((a,b) => b.value - a.value).slice(0,5).map((cat, i) => {
                  const total = categoryData.reduce((s,c) => s + c.value, 0);
                  const pct = total > 0 ? ((cat.value / total) * 100).toFixed(0) : 0;
                  return (
                    <div key={i} className="flex items-center gap-3 text-sm">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cat.fill }} />
                      <span className="text-gray-300 flex-1 truncate">{cat.name}</span>
                      <span className="text-gray-500 text-xs">{pct}%</span>
                      <span className="text-gray-400 font-medium tabular-nums">{formatCurrency(cat.value)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}

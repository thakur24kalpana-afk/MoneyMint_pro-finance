"use client";
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from "recharts";

interface ChartData {
  month: string;
  income: number;
  expense: number;
  savings: number;
}

interface ReportsTabProps {
  chartData: ChartData[];
  totalTransactions: number;
  formatCurrency: (v: number) => string;
  onExportCSV: () => void;
}

export default function ReportsTab({
  chartData, totalTransactions, formatCurrency, onExportCSV,
}: ReportsTabProps) {
  const tooltipContentStyle = {
    backgroundColor: "#1e293b",
    border: "1px solid #475569",
    borderRadius: "8px",
  };

  const fmt = (value: string | number | (string | number)[] | undefined): string => {
    if (value === undefined || value === null) return "₹0";
    const num = typeof value === "number" ? value : parseFloat(String(Array.isArray(value) ? value[0] : value));
    return isNaN(num) ? "₹0" : formatCurrency(num);
  };

  const avgIncome  = chartData.reduce((s, d) => s + d.income,  0) / Math.max(chartData.length, 1);
  const avgExpense = chartData.reduce((s, d) => s + d.expense, 0) / Math.max(chartData.length, 1);

  return (
    <div className="space-y-6">
      <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">

        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold">Financial Reports</h3>
          <button
            onClick={onExportCSV}
            className="px-4 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg text-sm transition"
          >
            📥 Export CSV
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          <div>
            <h4 className="font-medium mb-3">Income vs Expense</h4>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <XAxis dataKey="month" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={tooltipContentStyle} formatter={fmt as never} />
                  <Legend />
                  <Bar dataKey="income"  fill="#10b981" />
                  <Bar dataKey="expense" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-80 flex items-center justify-center text-gray-400">No data available</div>
            )}
          </div>

          <div>
            <h4 className="font-medium mb-3">Savings Trend</h4>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <XAxis dataKey="month" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={tooltipContentStyle} formatter={fmt as never} />
                  <Legend />
                  <Line
                    type="monotone" dataKey="savings"
                    stroke="#8b5cf6" strokeWidth={2}
                    dot={{ fill: "#8b5cf6" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-80 flex items-center justify-center text-gray-400">No data available</div>
            )}
          </div>

        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white/5 rounded-xl p-4">
            <p className="text-sm text-gray-400">Avg Monthly Income</p>
            <p className="text-2xl font-bold text-green-400">{formatCurrency(avgIncome)}</p>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <p className="text-sm text-gray-400">Avg Monthly Expense</p>
            <p className="text-2xl font-bold text-red-400">{formatCurrency(avgExpense)}</p>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <p className="text-sm text-gray-400">Total Transactions</p>
            <p className="text-2xl font-bold text-purple-400">{totalTransactions}</p>
          </div>
        </div>

      </div>
    </div>
  );
}
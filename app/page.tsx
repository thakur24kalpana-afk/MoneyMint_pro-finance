"use client";
import { useState, useEffect } from "react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend, AreaChart, Area
} from "recharts";

const COLORS = ["#10b981", "#ef4444"];
const CATEGORY_COLORS: Record<string, string> = {
  income: "#10b981",
  expense: "#ef4444",
  savings: "#3b82f6",
  investment: "#f59e0b",
};

interface Transaction {
  id: number;
  text: string;
  amount: number;
  category?: string;
  date?: string;
}

export default function App() {
  const [user, setUser] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [text, setText] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("expense");
  const [searchFilter, setSearchFilter] = useState("");
  const [monthFilter, setMonthFilter] = useState(new Date().toISOString().slice(0, 7));

  useEffect(() => {
    const saved = localStorage.getItem("data");
    const savedUser = localStorage.getItem("user");
    if (saved) setTransactions(JSON.parse(saved));
    if (savedUser) setUser(savedUser);
  }, []);

  useEffect(() => {
    localStorage.setItem("data", JSON.stringify(transactions));
  }, [transactions]);

  const handleLogin = () => {
    if (username.trim()) {
      setUser(username);
      localStorage.setItem("user", username);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  const addTransaction = () => {
    if (!text || !amount || isNaN(parseFloat(amount))) return;
    const newTx: Transaction = {
      id: Date.now(),
      text,
      amount: category === "income" ? parseFloat(amount) : -parseFloat(amount),
      category,
      date: new Date().toISOString().split('T')[0],
    };
    setTransactions([newTx, ...transactions]);
    setText("");
    setAmount("");
    setCategory("expense");
  };

  const deleteTransaction = (id: number) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  // Filter transactions by search and month
  const filteredTransactions = transactions.filter(t => {
    const matchSearch = t.text.toLowerCase().includes(searchFilter.toLowerCase());
    const matchMonth = t.date?.startsWith(monthFilter);
    return matchSearch && matchMonth;
  });

  const income = transactions.filter(t => t.amount > 0).reduce((a, b) => a + b.amount, 0);
  const expense = Math.abs(transactions.filter(t => t.amount < 0).reduce((a, b) => a + b.amount, 0));
  const balance = income - expense;

  // Category breakdown
  const categoryBreakdown = {
    income: transactions.filter(t => t.category === "income").reduce((a, b) => a + b.amount, 0),
    expense: Math.abs(transactions.filter(t => t.category === "expense").reduce((a, b) => a + Math.abs(b.amount), 0)),
    savings: Math.abs(transactions.filter(t => t.category === "savings").reduce((a, b) => a + b.amount, 0)),
    investment: Math.abs(transactions.filter(t => t.category === "investment").reduce((a, b) => a + b.amount, 0)),
  };

  // Monthly data for trend
  const monthlyData: Record<string, number> = {};
  transactions.forEach(t => {
    const month = t.date?.slice(0, 7) || new Date().toISOString().slice(0, 7);
    monthlyData[month] = (monthlyData[month] || 0) + t.amount;
  });

  const chartData = Object.entries(monthlyData)
    .sort()
    .map(([month, value]) => ({
      month: new Date(month + "-01").toLocaleDateString("en-US", { month: "short" }),
      balance: value,
      income: transactions
        .filter(t => t.date?.startsWith(month) && t.amount > 0)
        .reduce((a, b) => a + b.amount, 0),
      expense: Math.abs(
        transactions
          .filter(t => t.date?.startsWith(month) && t.amount < 0)
          .reduce((a, b) => a + b.amount, 0)
      ),
    }));

  const categoryData = [
    { name: "Income", value: categoryBreakdown.income, fill: CATEGORY_COLORS.income },
    { name: "Expense", value: categoryBreakdown.expense, fill: CATEGORY_COLORS.expense },
    { name: "Savings", value: categoryBreakdown.savings, fill: CATEGORY_COLORS.savings },
    { name: "Investment", value: categoryBreakdown.investment, fill: CATEGORY_COLORS.investment },
  ].filter(item => item.value > 0);

  // Top expenses
  const topExpenses = transactions
    .filter(t => t.amount < 0)
    .sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))
    .slice(0, 5);

  // Statistics
  const avgDailyExpense = expense / Math.max(new Set(transactions.map(t => t.date)).size, 1);
  const savingsRate = income > 0 ? ((balance / income) * 100).toFixed(1) : "0";
  const transactionCount = transactions.length;

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 shadow-2xl border border-white/20">
            <div className="text-center mb-8">
              <div className="inline-block p-3 bg-gradient-to-br from-green-400 to-blue-500 rounded-full mb-4">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M8.16 2.75a1 1 0 0 1 3.68 0v.71h1.25v-.71a1 1 0 0 1 3.68 0v.71h.16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4.16a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2h.16v-.71z"/>
                </svg>
              </div>
              <h1 className="text-4xl font-bold text-white mb-2">MoneyMint</h1>
              <p className="text-gray-300">Smart Finance Tracking</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">Full Name</label>
                <input
                  placeholder="Enter your name"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleLogin()}
                  className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition"
                />
              </div>
              <button
                onClick={handleLogin}
                className="w-full py-3 bg-gradient-to-r from-green-400 to-blue-500 text-white font-semibold rounded-lg hover:shadow-lg transition transform hover:scale-105"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Header */}
      <header className="bg-white/5 backdrop-blur-md border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-green-400 to-blue-500 rounded-lg">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M8.16 2.75a1 1 0 0 1 3.68 0v.71h1.25v-.71a1 1 0 0 1 3.68 0v.71h.16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4.16a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2h.16v-.71z"/>
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold">MoneyMint</h1>
              <p className="text-sm text-gray-400">Welcome, {user}!</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 text-sm font-medium transition"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Top Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {/* Balance Card */}
          <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 backdrop-blur-md rounded-2xl p-6 border border-blue-400/30 hover:border-blue-400/50 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-300 text-xs font-medium mb-1 uppercase">Balance</p>
                <h3 className="text-2xl font-bold">₹{Math.round(balance * 100) / 100}</h3>
                <p className="text-xs text-gray-400 mt-1">{balance >= 0 ? '📈 Positive' : '📉 Negative'}</p>
              </div>
              <div className="p-3 bg-blue-400/20 rounded-lg">
                <svg className="w-5 h-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M8.16 2.75a1 1 0 0 1 3.68 0v.71h1.25v-.71a1 1 0 0 1 3.68 0v.71h.16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4.16a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2h.16v-.71z"/>
                </svg>
              </div>
            </div>
          </div>

          {/* Income Card */}
          <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 backdrop-blur-md rounded-2xl p-6 border border-green-400/30 hover:border-green-400/50 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-300 text-xs font-medium mb-1 uppercase">Income</p>
                <h3 className="text-2xl font-bold text-green-400">₹{Math.round(income * 100) / 100}</h3>
                <p className="text-xs text-green-300 mt-1">+{transactionCount} transactions</p>
              </div>
              <div className="p-3 bg-green-400/20 rounded-lg">
                <svg className="w-5 h-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M12.5 1.5a.5.5 0 0 1 .5.5v3.362l1.957-1.957a.5.5 0 1 1 .707.707L13.707 6.07l3.536-3.535a.5.5 0 0 1 .707.707l-4 4a.5.5 0 0 1-.707 0l-2-2a.5.5 0 0 1 .707-.707L12 8.293V2a.5.5 0 0 1 .5-.5z"/>
                </svg>
              </div>
            </div>
          </div>

          {/* Expense Card */}
          <div className="bg-gradient-to-br from-red-500/20 to-rose-600/20 backdrop-blur-md rounded-2xl p-6 border border-red-400/30 hover:border-red-400/50 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-300 text-xs font-medium mb-1 uppercase">Expense</p>
                <h3 className="text-2xl font-bold text-red-400">₹{Math.round(expense * 100) / 100}</h3>
                <p className="text-xs text-red-300 mt-1">Avg: ₹{Math.round(avgDailyExpense * 100) / 100}/day</p>
              </div>
              <div className="p-3 bg-red-400/20 rounded-lg">
                <svg className="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M12.5 18.5a.5.5 0 0 1-.5-.5v-3.362l-1.957 1.957a.5.5 0 1 1-.707-.707L6.293 13.93l-3.536 3.535a.5.5 0 0 1-.707-.707l4-4a.5.5 0 0 1 .707 0l2 2a.5.5 0 0 1-.707.707L8 11.707V18a.5.5 0 0 1 .5.5z"/>
                </svg>
              </div>
            </div>
          </div>

          {/* Savings Rate Card */}
          <div className="bg-gradient-to-br from-purple-500/20 to-violet-600/20 backdrop-blur-md rounded-2xl p-6 border border-purple-400/30 hover:border-purple-400/50 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-300 text-xs font-medium mb-1 uppercase">Savings Rate</p>
                <h3 className="text-2xl font-bold text-purple-400">{savingsRate}%</h3>
                <p className="text-xs text-purple-300 mt-1">Of income saved</p>
              </div>
              <div className="p-3 bg-purple-400/20 rounded-lg">
                <svg className="w-5 h-5 text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M4.5 3a2.5 2.5 0 0 0-2.5 2.5v9A2.5 2.5 0 0 0 4.5 17h11a2.5 2.5 0 0 0 2.5-2.5v-9A2.5 2.5 0 0 0 15.5 3h-11zm0 2h11a.5.5 0 0 1 .5.5v1h-12v-1a.5.5 0 0 1 .5-.5zm12 8a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-4h12v4z"/>
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          {/* Sidebar - Add Transaction */}
          <div className="lg:col-span-1">
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 sticky top-24">
              <h2 className="text-lg font-bold mb-5">New Transaction</h2>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-2 uppercase">Description</label>
                  <input
                    placeholder="e.g., Grocery"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-2 uppercase">Amount</label>
                  <input
                    placeholder="0.00"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-2 uppercase">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition text-sm"
                  >
                    <option value="income" className="bg-slate-800">💰 Income</option>
                    <option value="expense" className="bg-slate-800">💸 Expense</option>
                    <option value="savings" className="bg-slate-800">🏦 Savings</option>
                    <option value="investment" className="bg-slate-800">📈 Investment</option>
                  </select>
                </div>

                <button
                  onClick={addTransaction}
                  className="w-full py-2 bg-gradient-to-r from-green-400 to-emerald-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-green-500/30 transition transform hover:scale-105 text-sm"
                >
                  + Add
                </button>
              </div>
            </div>
          </div>

          {/* Charts and Analytics */}
          <div className="lg:col-span-3 space-y-6">
            {/* Monthly Trend Chart */}
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
              <h3 className="text-lg font-semibold mb-4">Monthly Trend</h3>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={chartData}>
                    <XAxis dataKey="month" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }} />
                    <Legend />
                    <Area type="monotone" dataKey="income" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                    <Area type="monotone" dataKey="expense" stackId="1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.3} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-gray-400 text-center py-12">No data available</p>
              )}
            </div>

            {/* Category Breakdown and Line Chart */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Category Pie */}
              <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold mb-4">By Category</h3>
                {categoryData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie data={categoryData} dataKey="value" cx="50%" cy="50%" outerRadius={70} label={{ fill: "#fff", fontSize: 12 }}>
                        {categoryData.map((entry, index) => (
                          <Cell key={index} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-gray-400 text-center py-12">No categories</p>
                )}
              </div>

              {/* Income vs Expense Bar */}
              <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold mb-4">Comparison</h3>
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={chartData.slice(-6)}>
                      <XAxis dataKey="month" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }} />
                      <Legend />
                      <Bar dataKey="income" fill="#10b981" />
                      <Bar dataKey="expense" fill="#ef4444" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-gray-400 text-center py-12">No data</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section - Transactions and Top Expenses */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Transactions List */}
          <div className="lg:col-span-2 bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
            <div className="mb-4 flex flex-col gap-3">
              <h3 className="text-lg font-semibold">All Transactions</h3>
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Search transactions..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 text-sm"
                />
                <input
                  type="month"
                  value={monthFilter}
                  onChange={(e) => setMonthFilter(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-green-400 text-sm"
                />
              </div>
            </div>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredTransactions.length === 0 ? (
                <p className="text-gray-400 text-center py-8 text-sm">No transactions found</p>
              ) : (
                filteredTransactions.map((t) => (
                  <div key={t.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition group">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white text-sm truncate">{t.text}</p>
                      <div className="flex gap-2 mt-1">
                        <span className="text-xs px-2 py-1 rounded bg-white/10 text-gray-300">{t.category}</span>
                        <span className="text-xs text-gray-400">{t.date}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <span className={`font-semibold text-sm whitespace-nowrap ${t.amount > 0 ? "text-green-400" : "text-red-400"}`}>
                        {t.amount > 0 ? "+" : ""}₹{Math.round(Math.abs(t.amount) * 100) / 100}
                      </span>
                      <button
                        onClick={() => deleteTransaction(t.id)}
                        className="p-1 rounded lg:bg-red-500/20 hover:bg-red-500/40 text-red-400 opacity-0 group-hover:opacity-100 transition text-xs"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M9 2a1 1 0 0 0-.894.553L7.382 4H4a1 1 0 0 0 0 2v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V6a1 1 0 0 0 0-2h-3.382l-.724-1.447A1 1 0 0 0 11 2H9zM7 8a1 1 0 0 1 2 0v6a1 1 0 0 1-2 0V8zm5-1a1 1 0 0 0-1 1v6a1 1 0 0 0 2 0V8a1 1 0 0 0-1-1z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Top Expenses */}
          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 h-fit">
            <h3 className="text-lg font-semibold mb-4">Top Expenses</h3>
            <div className="space-y-3">
              {topExpenses.length === 0 ? (
                <p className="text-gray-400 text-center py-8 text-sm">No expenses yet</p>
              ) : (
                topExpenses.map((t, index) => (
                  <div key={t.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition">
                    <div className="flex items-center gap-3 flex-1">
                      <span className="text-lg font-bold text-gray-400 w-6">{index + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-white text-sm truncate">{t.text}</p>
                        <p className="text-xs text-gray-400">{t.date}</p>
                      </div>
                    </div>
                    <span className="text-red-400 font-semibold text-sm ml-2">₹{Math.round(Math.abs(t.amount) * 100) / 100}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
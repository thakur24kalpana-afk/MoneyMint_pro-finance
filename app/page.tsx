"use client";
import { useState, useEffect } from "react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, BarChart, Bar, Legend, AreaChart, Area
} from "recharts";

const CATEGORY_COLORS: Record<string, string> = {
  income: "#10b981",
  expense: "#ef4444",
  savings: "#3b82f6",
  investment: "#f59e0b",
  food: "#f59e0b",
  transport: "#8b5cf6",
  shopping: "#ec4899",
  entertainment: "#06b6d4",
  bills: "#6366f1",
  healthcare: "#14b8a6",
};

interface Transaction {
  id: number;
  text: string;
  amount: number;
  category: string;
  date: string;
  type: "income" | "expense";
}

interface Budget {
  category: string;
  limit: number;
  spent: number;
}

interface Goal {
  id: number;
  name: string;
  target: number;
  current: number;
  deadline?: string;
}

// Demo transactions to show charts immediately
const DEMO_TRANSACTIONS: Transaction[] = [
  { id: 1, text: "Salary", amount: 50000, category: "income", date: "2024-03-01", type: "income" },
  { id: 2, text: "Groceries", amount: 5000, category: "food", date: "2024-03-05", type: "expense" },
  { id: 3, text: "Uber", amount: 500, category: "transport", date: "2024-03-06", type: "expense" },
  { id: 4, text: "Netflix", amount: 649, category: "entertainment", date: "2024-03-07", type: "expense" },
  { id: 5, text: "Electricity Bill", amount: 1500, category: "bills", date: "2024-03-10", type: "expense" },
  { id: 6, text: "Zomato", amount: 800, category: "food", date: "2024-03-12", type: "expense" },
  { id: 7, text: "Freelance", amount: 15000, category: "income", date: "2024-03-15", type: "income" },
  { id: 8, text: "Shopping", amount: 3000, category: "shopping", date: "2024-03-18", type: "expense" },
  { id: 9, text: "Doctor", amount: 1200, category: "healthcare", date: "2024-03-20", type: "expense" },
  { id: 10, text: "Restaurant", amount: 2000, category: "food", date: "2024-03-22", type: "expense" },
  { id: 11, text: "Salary", amount: 50000, category: "income", date: "2024-04-01", type: "income" },
  { id: 12, text: "Groceries", amount: 4500, category: "food", date: "2024-04-05", type: "expense" },
  { id: 13, text: "Petrol", amount: 3000, category: "transport", date: "2024-04-08", type: "expense" },
  { id: 14, text: "Amazon Prime", amount: 299, category: "entertainment", date: "2024-04-10", type: "expense" },
  { id: 15, text: "Rent", amount: 15000, category: "bills", date: "2024-04-12", type: "expense" },
  { id: 16, text: "Bonus", amount: 10000, category: "income", date: "2024-04-15", type: "income" },
  { id: 17, text: "Clothes", amount: 5000, category: "shopping", date: "2024-04-18", type: "expense" },
  { id: 18, text: "Gym", amount: 2000, category: "healthcare", date: "2024-04-20", type: "expense" },
  { id: 19, text: "Movie", amount: 800, category: "entertainment", date: "2024-04-22", type: "expense" },
  { id: 20, text: "Salary", amount: 55000, category: "income", date: "2024-05-01", type: "income" },
  { id: 21, text: "Groceries", amount: 6000, category: "food", date: "2024-05-05", type: "expense" },
  { id: 22, text: "Cab", amount: 800, category: "transport", date: "2024-05-06", type: "expense" },
  { id: 23, text: "Mobile Bill", amount: 699, category: "bills", date: "2024-05-08", type: "expense" },
  { id: 24, text: "Investment", amount: 10000, category: "savings", date: "2024-05-10", type: "expense" },
  { id: 25, text: "Dining Out", amount: 2500, category: "food", date: "2024-05-15", type: "expense" },
];

export default function App() {
  const [user, setUser] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>(DEMO_TRANSACTIONS);
  const [text, setText] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("food");
  const [type, setType] = useState<"income" | "expense">("expense");
  const [searchFilter, setSearchFilter] = useState("");
  const [monthFilter, setMonthFilter] = useState(new Date().toISOString().slice(0, 7));
  const [budgets, setBudgets] = useState<Budget[]>([
    { category: "food", limit: 8000, spent: 0 },
    { category: "transport", limit: 5000, spent: 0 },
    { category: "shopping", limit: 6000, spent: 0 },
    { category: "entertainment", limit: 3000, spent: 0 },
    { category: "bills", limit: 10000, spent: 0 },
    { category: "healthcare", limit: 4000, spent: 0 },
  ]);
  const [goals, setGoals] = useState<Goal[]>([
    { id: 1, name: "Emergency Fund", target: 50000, current: 15000 },
    { id: 2, name: "Vacation", target: 30000, current: 8000 },
    { id: 3, name: "New Laptop", target: 80000, current: 25000 },
  ]);
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [goalName, setGoalName] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const [activeTab, setActiveTab] = useState<"dashboard" | "budgets" | "goals" | "reports">("dashboard");

  useEffect(() => {
    const saved = localStorage.getItem("transactions");
    const savedUser = localStorage.getItem("user");
    const savedBudgets = localStorage.getItem("budgets");
    const savedGoals = localStorage.getItem("goals");
    if (saved) setTransactions(JSON.parse(saved));
    if (savedUser) setUser(savedUser);
    if (savedBudgets) setBudgets(JSON.parse(savedBudgets));
    if (savedGoals) setGoals(JSON.parse(savedGoals));
  }, []);

  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
    updateBudgetSpent();
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("budgets", JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem("goals", JSON.stringify(goals));
  }, [goals]);

  const updateBudgetSpent = () => {
    const updatedBudgets = budgets.map(budget => ({
      ...budget,
      spent: Math.abs(transactions
        .filter(t => t.category === budget.category && t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0))
    }));
    setBudgets(updatedBudgets);
  };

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
      amount: parseFloat(amount),
      category,
      date: new Date().toISOString().split('T')[0],
      type,
    };
    
    setTransactions([newTx, ...transactions]);
    setText("");
    setAmount("");
    setCategory("food");
    setType("expense");
  };

  const deleteTransaction = (id: number) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const addOrUpdateBudget = () => {
    if (!editingBudget) return;
    const updatedBudgets = budgets.map(b => 
      b.category === editingBudget.category 
        ? { ...b, limit: editingBudget.limit }
        : b
    );
    setBudgets(updatedBudgets);
    setShowBudgetModal(false);
    setEditingBudget(null);
  };

  const addGoal = () => {
    if (!goalName || !goalTarget || isNaN(parseFloat(goalTarget))) return;
    const newGoal: Goal = {
      id: Date.now(),
      name: goalName,
      target: parseFloat(goalTarget),
      current: 0,
    };
    setGoals([...goals, newGoal]);
    setGoalName("");
    setGoalTarget("");
    setShowGoalModal(false);
  };

  const deleteGoal = (id: number) => {
    setGoals(goals.filter(g => g.id !== id));
  };

  const updateGoalProgress = (id: number, amount: number) => {
    setGoals(goals.map(g => 
      g.id === id ? { ...g, current: Math.min(g.current + amount, g.target) } : g
    ));
  };

  const exportToCSV = () => {
    let csv = "Date,Description,Amount,Category,Type\n";
    transactions.forEach(t => {
      csv += `${t.date},"${t.text}",${t.amount},${t.category},${t.type}\n`;
    });
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transactions_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  // Filter transactions
  const filteredTransactions = transactions.filter(t => {
    const matchSearch = t.text.toLowerCase().includes(searchFilter.toLowerCase());
    const matchMonth = t.date.startsWith(monthFilter);
    return matchSearch && matchMonth;
  });

  // Calculations
  const income = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  
  const expense = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);
  
  const balance = income - expense;
  const savingsRate = income > 0 ? ((balance / income) * 100).toFixed(1) : "0";

  // Category breakdown for expenses
  const expenseByCategory = transactions
    .filter(t => t.type === "expense")
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const categoryData = Object.entries(expenseByCategory).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
    fill: CATEGORY_COLORS[name] || "#64748b"
  }));

  // Monthly data
  const monthlyData: Record<string, { income: number; expense: number }> = {};
  transactions.forEach(t => {
    const month = t.date.slice(0, 7);
    if (!monthlyData[month]) {
      monthlyData[month] = { income: 0, expense: 0 };
    }
    if (t.type === "income") {
      monthlyData[month].income += t.amount;
    } else {
      monthlyData[month].expense += t.amount;
    }
  });

  const chartData = Object.entries(monthlyData)
    .sort()
    .map(([month, data]) => ({
      month: new Date(month + "-01").toLocaleDateString("en-US", { month: "short", year: "numeric" }),
      income: data.income,
      expense: data.expense,
      savings: data.income - data.expense,
    }));

  // Top expenses
  const topExpenses = transactions
    .filter(t => t.type === "expense")
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  // Format currency helper
  const formatCurrency = (value: number) => {
    return `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md animate-in fade-in zoom-in duration-500">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 shadow-2xl border border-white/20">
            <div className="text-center mb-8">
              <div className="inline-block p-4 bg-gradient-to-br from-green-400 to-blue-500 rounded-2xl mb-4">
                <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z"/>
                  <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd"/>
                </svg>
              </div>
              <h1 className="text-4xl font-bold text-white mb-2">MoneyMint</h1>
              <p className="text-gray-300">Smart Finance Tracker</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">Your Name</label>
                <input
                  placeholder="Enter your name"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleLogin()}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition"
                />
              </div>
              <button
                onClick={handleLogin}
                className="w-full py-3 bg-gradient-to-r from-green-400 to-blue-500 text-white font-semibold rounded-xl hover:shadow-lg transition transform hover:scale-105"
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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-white/5 backdrop-blur-md border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-green-400 to-blue-500 rounded-xl">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z"/>
                  <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd"/>
                </svg>
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
                  MoneyMint
                </h1>
                <p className="text-xs text-gray-400">Welcome back, {user}!</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 text-sm font-medium transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-white/10 pb-4">
          {[
            { id: "dashboard", label: "📊 Dashboard", color: "green" },
            { id: "budgets", label: "💰 Budgets", color: "blue" },
            { id: "goals", label: "🎯 Goals", color: "purple" },
            { id: "reports", label: "📈 Reports", color: "orange" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 sm:px-6 py-2 rounded-xl font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? `bg-${tab.color}-500/30 border border-${tab.color}-400 text-${tab.color}-400 shadow-lg`
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dashboard Tab */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 backdrop-blur-md rounded-2xl p-6 border border-blue-400/30 hover:border-blue-400/50 transition-all duration-300 hover:scale-105">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-300 text-xs font-medium mb-1 uppercase">Total Balance</p>
                    <h3 className="text-2xl font-bold">{formatCurrency(balance)}</h3>
                    <p className={`text-xs mt-1 ${balance >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {balance >= 0 ? '📈 Positive' : '📉 Negative'}
                    </p>
                  </div>
                  <div className="p-3 bg-blue-400/20 rounded-xl">
                    <svg className="w-6 h-6 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M8.16 2.75a1 1 0 0 1 3.68 0v.71h1.25v-.71a1 1 0 0 1 3.68 0v.71h.16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4.16a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2h.16v-.71z"/>
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 backdrop-blur-md rounded-2xl p-6 border border-green-400/30 hover:border-green-400/50 transition-all duration-300 hover:scale-105">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-300 text-xs font-medium mb-1 uppercase">Total Income</p>
                    <h3 className="text-2xl font-bold text-green-400">{formatCurrency(income)}</h3>
                    <p className="text-xs text-green-300 mt-1">This month</p>
                  </div>
                  <div className="p-3 bg-green-400/20 rounded-xl">
                    <svg className="w-6 h-6 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M12.5 1.5a.5.5 0 0 1 .5.5v3.362l1.957-1.957a.5.5 0 1 1 .707.707L13.707 6.07l3.536-3.535a.5.5 0 0 1 .707.707l-4 4a.5.5 0 0 1-.707 0l-2-2a.5.5 0 0 1 .707-.707L12 8.293V2a.5.5 0 0 1 .5-.5z"/>
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-red-500/20 to-rose-600/20 backdrop-blur-md rounded-2xl p-6 border border-red-400/30 hover:border-red-400/50 transition-all duration-300 hover:scale-105">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-300 text-xs font-medium mb-1 uppercase">Total Expenses</p>
                    <h3 className="text-2xl font-bold text-red-400">{formatCurrency(expense)}</h3>
                    <p className="text-xs text-red-300 mt-1">Track your spending</p>
                  </div>
                  <div className="p-3 bg-red-400/20 rounded-xl">
                    <svg className="w-6 h-6 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M12.5 18.5a.5.5 0 0 1-.5-.5v-3.362l-1.957 1.957a.5.5 0 1 1-.707-.707L6.293 13.93l-3.536 3.535a.5.5 0 0 1-.707-.707l4-4a.5.5 0 0 1 .707 0l2 2a.5.5 0 0 1-.707.707L8 11.707V18a.5.5 0 0 1 .5.5z"/>
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-500/20 to-violet-600/20 backdrop-blur-md rounded-2xl p-6 border border-purple-400/30 hover:border-purple-400/50 transition-all duration-300 hover:scale-105">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-300 text-xs font-medium mb-1 uppercase">Savings Rate</p>
                    <h3 className="text-2xl font-bold text-purple-400">{savingsRate}%</h3>
                    <p className="text-xs text-purple-300 mt-1">Of income saved</p>
                  </div>
                  <div className="p-3 bg-purple-400/20 rounded-xl">
                    <svg className="w-6 h-6 text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M4.5 3a2.5 2.5 0 0 0-2.5 2.5v9A2.5 2.5 0 0 0 4.5 17h11a2.5 2.5 0 0 0 2.5-2.5v-9A2.5 2.5 0 0 0 15.5 3h-11z"/>
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Monthly Trend */}
              <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold mb-4">Monthly Trend</h3>
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={320}>
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                      <YAxis stroke="#94a3b8" fontSize={12} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569", borderRadius: "8px" }}
                        formatter={(value: number | undefined) => {
                          if (value === undefined) return "₹0";
                          return formatCurrency(value);
                        }}
                      />
                      <Legend />
                      <Area type="monotone" dataKey="income" stroke="#10b981" fill="url(#colorIncome)" />
                      <Area type="monotone" dataKey="expense" stroke="#ef4444" fill="url(#colorExpense)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-80 flex items-center justify-center text-gray-400">
                    <div className="text-center">
                      <p className="mb-2">No data available</p>
                      <p className="text-sm">Add some transactions to see charts!</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Expense Breakdown */}
              <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold mb-4">Expense Breakdown</h3>
                {categoryData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={320}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, percent }) => {
                          const percentage = percent ? (percent * 100).toFixed(0) : "0";
                          return `${name} ${percentage}%`;
                        }}
                        labelLine={false}
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={index} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569", borderRadius: "8px" }}
                        formatter={(value: number | undefined) => {
                          if (value === undefined) return "₹0";
                          return formatCurrency(value);
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-80 flex items-center justify-center text-gray-400">
                    <div className="text-center">
                      <p className="mb-2">No expenses recorded</p>
                      <p className="text-sm">Add some expense transactions to see breakdown!</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Add Transaction & Recent Transactions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Add Transaction Form */}
              <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold mb-4">Add Transaction</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Type</label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setType("expense")}
                        className={`flex-1 py-2 rounded-lg font-medium transition ${
                          type === "expense"
                            ? "bg-red-500 text-white"
                            : "bg-white/10 text-gray-400 hover:bg-white/20"
                        }`}
                      >
                        Expense
                      </button>
                      <button
                        onClick={() => setType("income")}
                        className={`flex-1 py-2 rounded-lg font-medium transition ${
                          type === "income"
                            ? "bg-green-500 text-white"
                            : "bg-white/10 text-gray-400 hover:bg-white/20"
                        }`}
                      >
                        Income
                      </button>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Description</label>
                    <input
                      placeholder="e.g., Grocery shopping"
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Amount (₹)</label>
                    <input
                      placeholder="0.00"
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-green-400"
                    >
                      <option value="food">🍔 Food & Dining</option>
                      <option value="transport">🚗 Transport</option>
                      <option value="shopping">🛍️ Shopping</option>
                      <option value="entertainment">🎬 Entertainment</option>
                      <option value="bills">📄 Bills & Utilities</option>
                      <option value="healthcare">🏥 Healthcare</option>
                    </select>
                  </div>

                  <button
                    onClick={addTransaction}
                    className="w-full py-2 bg-gradient-to-r from-green-400 to-emerald-500 text-white font-semibold rounded-lg hover:shadow-lg transition transform hover:scale-105"
                  >
                    + Add Transaction
                  </button>
                </div>
              </div>

              {/* Recent Transactions */}
              <div className="lg:col-span-2 bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
                <div className="mb-4 flex flex-col sm:flex-row gap-3 justify-between">
                  <h3 className="text-lg font-semibold">Recent Transactions</h3>
                  <div className="flex gap-2">
                    <input
                      placeholder="Search..."
                      value={searchFilter}
                      onChange={(e) => setSearchFilter(e.target.value)}
                      className="px-3 py-1 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                    />
                    <input
                      type="month"
                      value={monthFilter}
                      onChange={(e) => setMonthFilter(e.target.value)}
                      className="px-3 py-1 rounded-lg bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                    />
                  </div>
                </div>
                
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {filteredTransactions.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">No transactions found</p>
                  ) : (
                    filteredTransactions.map((t) => (
                      <div key={t.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl hover:bg-white/10 transition group">
                        <div className="flex-1">
                          <p className="font-medium text-white">{t.text}</p>
                          <div className="flex gap-2 mt-1">
                            <span className="text-xs px-2 py-1 rounded bg-white/10 text-gray-300">
                              {t.category.charAt(0).toUpperCase() + t.category.slice(1)}
                            </span>
                            <span className="text-xs text-gray-400">{t.date}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`font-semibold ${t.type === "income" ? "text-green-400" : "text-red-400"}`}>
                            {t.type === "income" ? "+" : "-"}{formatCurrency(t.amount)}
                          </span>
                          <button
                            onClick={() => deleteTransaction(t.id)}
                            className="p-1 rounded bg-red-500/20 hover:bg-red-500/40 text-red-400 opacity-0 group-hover:opacity-100 transition"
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
            </div>

            {/* Top Expenses */}
            {topExpenses.length > 0 && (
              <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
                <h3 className="text-lg font-semibold mb-4">Top Expenses</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {topExpenses.map((expense, index) => (
                    <div key={expense.id} className="bg-white/5 rounded-xl p-4">
                      <p className="text-2xl font-bold text-red-400">#{index + 1}</p>
                      <p className="font-medium text-white mt-2">{expense.text}</p>
                      <p className="text-sm text-gray-400">{expense.date}</p>
                      <p className="text-lg font-bold text-red-400 mt-2">{formatCurrency(expense.amount)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Budgets Tab */}
        {activeTab === "budgets" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {budgets.map((budget) => {
                const percentage = (budget.spent / budget.limit) * 100;
                const isOverBudget = budget.spent > budget.limit;
                
                return (
                  <div key={budget.category} className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 hover:border-white/20 transition">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold capitalize">{budget.category}</h3>
                      <span className={`text-sm font-bold px-3 py-1 rounded ${
                        isOverBudget ? "bg-red-500/30 text-red-400" : "bg-green-500/30 text-green-400"
                      }`}>
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                    <div className="space-y-3">
                      <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-2 rounded-full transition-all duration-500 ${
                            isOverBudget ? "bg-red-500" : "bg-green-500"
                          }`}
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Spent: <span className="font-bold">{formatCurrency(budget.spent)}</span></span>
                        <span>Limit: <span className="font-bold">{formatCurrency(budget.limit)}</span></span>
                      </div>
                      {isOverBudget && (
                        <p className="text-xs text-red-400">
                          ⚠ Over budget by {formatCurrency(budget.spent - budget.limit)}
                        </p>
                      )}
                      {!isOverBudget && (
                        <p className="text-xs text-green-400">
                          ✅ Remaining: {formatCurrency(budget.limit - budget.spent)}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        setEditingBudget(budget);
                        setShowBudgetModal(true);
                      }}
                      className="mt-4 w-full py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm transition"
                    >
                      Edit Budget
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl p-8 border border-white/10 text-center">
              <h3 className="text-xl font-bold mb-2">Budget Tips</h3>
              <p className="text-gray-300">Follow the 50/30/20 rule: 50% needs, 30% wants, 20% savings</p>
            </div>
          </div>
        )}

        {/* Goals Tab */}
        {activeTab === "goals" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {goals.map((goal) => {
                const percentage = (goal.current / goal.target) * 100;
                
                return (
                  <div key={goal.id} className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 hover:border-white/20 transition">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold">{goal.name}</h3>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="p-2 rounded bg-red-500/20 hover:bg-red-500/40 text-red-400 transition"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="space-y-3">
                      <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                        <div
                          className="h-3 rounded-full bg-gradient-to-r from-purple-400 to-purple-600 transition-all duration-500"
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Progress: <span className="font-bold">{formatCurrency(goal.current)}</span></span>
                        <span>Target: <span className="font-bold">{formatCurrency(goal.target)}</span></span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className={`text-sm font-bold ${percentage >= 100 ? "text-green-400" : "text-gray-400"}`}>
                          {percentage.toFixed(1)}% Complete
                        </span>
                        <span className="text-xs text-gray-400">
                          Remaining: {formatCurrency(goal.target - goal.current)}
                        </span>
                      </div>
                      {percentage < 100 && (
                        <div className="mt-4">
                          <label className="text-xs text-gray-400 mb-1 block">Add Progress</label>
                          <div className="flex gap-2">
                            <input
                              type="number"
                              placeholder="Amount"
                              className="flex-1 px-3 py-1 rounded-lg bg-white/10 border border-white/20 text-white text-sm"
                              onKeyPress={(e) => {
                                if (e.key === "Enter") {
                                  const amount = parseFloat((e.target as HTMLInputElement).value);
                                  if (!isNaN(amount)) updateGoalProgress(goal.id, amount);
                                  (e.target as HTMLInputElement).value = "";
                                }
                              }}
                            />
                            <button
                              onClick={(e) => {
                                const input = (e.target as HTMLElement).previousElementSibling as HTMLInputElement;
                                const amount = parseFloat(input.value);
                                if (!isNaN(amount)) updateGoalProgress(goal.id, amount);
                                input.value = "";
                              }}
                              className="px-3 py-1 bg-purple-500 rounded-lg text-sm hover:bg-purple-600 transition"
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => setShowGoalModal(true)}
              className="w-full py-4 bg-gradient-to-r from-purple-400 to-purple-500 text-white font-semibold rounded-2xl hover:shadow-lg transition transform hover:scale-105"
            >
              + Create New Financial Goal
            </button>
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === "reports" && (
          <div className="space-y-6">
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold">Financial Reports</h3>
                <button
                  onClick={exportToCSV}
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
                        <Tooltip 
                          contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }}
                          formatter={(value: number | undefined) => {
                            if (value === undefined) return "₹0";
                            return formatCurrency(value);
                          }}
                        />
                        <Legend />
                        <Bar dataKey="income" fill="#10b981" />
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
                        <Tooltip 
                          contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }}
                          formatter={(value: number | undefined) => {
                            if (value === undefined) return "₹0";
                            return formatCurrency(value);
                          }}
                        />
                        <Legend />
                        <Line type="monotone" dataKey="savings" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: "#8b5cf6" }} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-80 flex items-center justify-center text-gray-400">No data available</div>
                  )}
                </div>
              </div>

              {/* Summary Statistics */}
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-sm text-gray-400">Average Monthly Income</p>
                  <p className="text-2xl font-bold text-green-400">
                    {formatCurrency(chartData.reduce((sum, d) => sum + d.income, 0) / Math.max(chartData.length, 1))}
                  </p>
                </div>
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-sm text-gray-400">Average Monthly Expense</p>
                  <p className="text-2xl font-bold text-red-400">
                    {formatCurrency(chartData.reduce((sum, d) => sum + d.expense, 0) / Math.max(chartData.length, 1))}
                  </p>
                </div>
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-sm text-gray-400">Total Transactions</p>
                  <p className="text-2xl font-bold text-purple-400">{transactions.length}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      {showBudgetModal && editingBudget && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl p-6 border border-white/20 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">Edit {editingBudget.category} Budget</h2>
            <input
              type="number"
              value={editingBudget.limit}
              onChange={(e) => setEditingBudget({ ...editingBudget, limit: parseFloat(e.target.value) || 0 })}
              className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <div className="flex gap-3">
              <button onClick={addOrUpdateBudget} className="flex-1 py-2 bg-blue-500 rounded-lg hover:bg-blue-600 transition">
                Save
              </button>
              <button onClick={() => setShowBudgetModal(false)} className="flex-1 py-2 bg-gray-600 rounded-lg hover:bg-gray-700 transition">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showGoalModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl p-6 border border-white/20 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">Create New Goal</h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Goal Name"
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
              <input
                type="number"
                placeholder="Target Amount"
                value={goalTarget}
                onChange={(e) => setGoalTarget(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
              <div className="flex gap-3">
                <button onClick={addGoal} className="flex-1 py-2 bg-purple-500 rounded-lg hover:bg-purple-600 transition">
                  Create
                </button>
                <button onClick={() => setShowGoalModal(false)} className="flex-1 py-2 bg-gray-600 rounded-lg hover:bg-gray-700 transition">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
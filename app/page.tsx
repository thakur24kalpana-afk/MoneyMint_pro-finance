"use client";
import { useState, useEffect, useMemo } from "react";
import Header from "./components/Header";
import StatsCards from "./components/StatsCards";
import TransactionForm from "./components/TransactionForm";
import TransactionList from "./components/TransactionList";
import Charts from "./components/Charts";
import BudgetsTab from "./components/BudgetsTab";
import GoalsTab from "./components/GoalsTab";
import ReportsTab from "./components/ReportsTab";

const CATEGORY_COLORS: Record<string, string> = {
  income: "#10b981", expense: "#ef4444", savings: "#3b82f6",
  investment: "#f59e0b", food: "#f59e0b", transport: "#8b5cf6",
  shopping: "#ec4899", entertainment: "#06b6d4", bills: "#6366f1",
  healthcare: "#14b8a6",
};

export interface Transaction {
  id: number; text: string; amount: number;
  category: string; date: string; type: "income" | "expense";
}
export interface Budget { category: string; limit: number; }
export interface Goal { id: number; name: string; target: number; current: number; }

const DEMO_TRANSACTIONS: Transaction[] = [
  { id: 1, text: "Salary", amount: 50000, category: "income", date: "2026-02-01", type: "income" },
];

const TABS = [
  { id: "dashboard", label: "📊 Dashboard" },
  { id: "budgets", label: "💰 Budgets" },
  { id: "goals", label: "🎯 Goals" },
  { id: "reports", label: "📈 Reports" },
] as const;

type TabId = typeof TABS[number]["id"];

export default function App() {
  const [user, setUser] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>(DEMO_TRANSACTIONS);

  const [text, setText] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("food");
  const [type, setType] = useState<"income" | "expense">("expense");

  const [searchFilter, setSearchFilter] = useState("");
  const [monthFilter, setMonthFilter] = useState("2026-04");

  const [budgets, setBudgets] = useState<Budget[]>([
    { category: "food", limit: 8000 },
    { category: "transport", limit: 5000 },
  ]);

  const [goals, setGoals] = useState<Goal[]>([]);
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [hydrated, setHydrated] = useState(false);

  // ✅ LOCAL STORAGE FIXED (NO LOOP)
  useEffect(() => {
    const t = localStorage.getItem("mm_transactions");
    const u = localStorage.getItem("mm_user");
    if (t) setTransactions(JSON.parse(t));
    if (u) setUser(u);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("mm_transactions", JSON.stringify(transactions));
  }, [transactions, hydrated]);

  // ✅ ADD TRANSACTION
  const addTransaction = () => {
    if (!text || !amount) return;
    setTransactions(prev => [{
      id: Date.now(),
      text,
      amount: parseFloat(amount),
      category,
      date: new Date().toISOString().split("T")[0],
      type,
    }, ...prev]);

    setText(""); setAmount("");
  };

  const deleteTransaction = (id: number) =>
    setTransactions(prev => prev.filter(t => t.id !== id));

  // ✅ FIX: COMPUTED BUDGET (NO STATE LOOP)
  const computedBudgets = useMemo(() => {
    return budgets.map(b => ({
      ...b,
      spent: transactions
        .filter(t => t.category === b.category && t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0),
    }));
  }, [transactions, budgets]);

  // ✅ FAST CALCULATIONS
  const income = useMemo(() =>
    transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0),
    [transactions]
  );

  const expense = useMemo(() =>
    transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0),
    [transactions]
  );

  const balance = income - expense;

  const formatCurrency = (v: number) =>
    `₹${v.toLocaleString("en-IN")}`;

  // LOGIN
  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div>
          <input
            placeholder="Enter name"
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
          <button onClick={() => {
            setUser(username);
            localStorage.setItem("mm_user", username);
          }}>
            Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header user={user} onLogout={() => setUser(null)} />

      <div className="p-4 flex gap-2">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "dashboard" && (
        <>
          <StatsCards
            balance={balance}
            income={income}
            expense={expense}
            savingsRate={"0"}
            formatCurrency={formatCurrency}
          />

          <TransactionForm
            text={text} setText={setText}
            amount={amount} setAmount={setAmount}
            category={category} setCategory={setCategory}
            type={type} setType={setType}
            onAdd={addTransaction}
          />

          <TransactionList
            transactions={transactions}
            searchFilter={searchFilter}
            setSearchFilter={setSearchFilter}
            monthFilter={monthFilter}
            setMonthFilter={setMonthFilter}
            onDelete={deleteTransaction}
            formatCurrency={formatCurrency}
          />
        </>
      )}

      {activeTab === "budgets" && (
        <BudgetsTab
          budgets={computedBudgets as any}
          setBudgets={setBudgets}
          formatCurrency={formatCurrency}
        />
      )}
    </div>
  );
}
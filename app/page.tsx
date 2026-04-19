"use client";
import { useState, useEffect } from "react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";

const COLORS = ["#22c55e", "#ef4444"];

export default function App() {
  const [user, setUser] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [text, setText] = useState("");
  const [amount, setAmount] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("data");
    if (saved) setTransactions(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("data", JSON.stringify(transactions));
  }, [transactions]);

  const addTransaction = () => {
    if (!text || !amount) return;
    const newTx = {
      id: Date.now(),
      text,
      amount: parseFloat(amount),
    };
    setTransactions([...transactions, newTx]);
    setText("");
    setAmount("");
  };

  const income = transactions.filter(t => t.amount > 0).reduce((a, b) => a + b.amount, 0);
  const expense = transactions.filter(t => t.amount < 0).reduce((a, b) => a + b.amount, 0);
  const balance = income + expense;

  const chartData = transactions.map((t, i) => ({
    name: i,
    value: t.amount,
  }));

  const pieData = [
    { name: "Income", value: income },
    { name: "Expense", value: Math.abs(expense) },
  ];

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="bg-gray-800 p-6 rounded-xl text-white">
          <h1 className="text-xl mb-4">Login</h1>
          <input
            placeholder="Enter name"
            className="p-2 mb-4 w-full text-black"
            onChange={(e) => setUser(e.target.value)}
          />
          <button
            onClick={() => setUser("user")}
            className="bg-blue-500 w-full p-2 rounded"
          >
            Enter
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <h1 className="text-3xl mb-6">💰 Pro Finance Dashboard</h1>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-800 p-4 rounded">Balance ₹{balance}</div>
        <div className="bg-gray-800 p-4 rounded text-green-400">Income ₹{income}</div>
        <div className="bg-gray-800 p-4 rounded text-red-400">Expense ₹{Math.abs(expense)}</div>
      </div>

      <div className="bg-gray-800 p-4 rounded mb-6">
        <input
          className="p-2 mr-2 text-black"
          placeholder="Text"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <input
          className="p-2 mr-2 text-black"
          placeholder="Amount (+/-)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <button onClick={addTransaction} className="bg-blue-500 p-2 rounded">
          Add
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gray-800 p-4 rounded">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <XAxis dataKey="name" stroke="#fff" />
              <YAxis stroke="#fff" />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#22c55e" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-gray-800 p-4 rounded">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} dataKey="value">
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-gray-800 p-4 rounded">
        <h2 className="mb-4">Transactions</h2>
        {transactions.map((t) => (
          <div key={t.id} className="flex justify-between border-b py-2">
            <span>{t.text}</span>
            <span className={t.amount > 0 ? "text-green-400" : "text-red-400"}>
              ₹{t.amount}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
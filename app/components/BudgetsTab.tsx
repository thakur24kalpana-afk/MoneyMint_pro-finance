"use client";
import { useState } from "react";

export interface Budget {
  category: string;
  limit: number;
  spent: number;
}

interface BudgetsTabProps {
  budgets: Budget[];
  setBudgets: (b: Budget[]) => void;
  formatCurrency: (v: number) => string;
}

export default function BudgetsTab({ budgets, setBudgets, formatCurrency }: BudgetsTabProps) {
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [showModal, setShowModal] = useState(false);

  const saveEdit = () => {
    if (!editingBudget) return;
    setBudgets(budgets.map(b =>
      b.category === editingBudget.category ? { ...b, limit: editingBudget.limit } : b
    ));
    setShowModal(false);
    setEditingBudget(null);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {budgets.map(budget => {
          const pct = (budget.spent / budget.limit) * 100;
          const over = budget.spent > budget.limit;

          return (
            <div key={budget.category}
              className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 hover:border-white/20 transition">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold capitalize">{budget.category}</h3>
                <span className={`text-sm font-bold px-3 py-1 rounded ${
                  over ? "bg-red-500/30 text-red-400" : "bg-green-500/30 text-green-400"
                }`}>
                  {pct.toFixed(1)}%
                </span>
              </div>

              <div className="space-y-3">
                <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${over ? "bg-red-500" : "bg-green-500"}`}
                    style={{ width: `${Math.min(pct, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-sm">
                  <span>Spent: <span className="font-bold">{formatCurrency(budget.spent)}</span></span>
                  <span>Limit: <span className="font-bold">{formatCurrency(budget.limit)}</span></span>
                </div>
                {over ? (
                  <p className="text-xs text-red-400">⚠ Over budget by {formatCurrency(budget.spent - budget.limit)}</p>
                ) : (
                  <p className="text-xs text-green-400">✅ Remaining: {formatCurrency(budget.limit - budget.spent)}</p>
                )}
              </div>

              <button
                onClick={() => { setEditingBudget(budget); setShowModal(true); }}
                className="mt-4 w-full py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm transition"
              >
                Edit Budget
              </button>
            </div>
          );
        })}
      </div>

      <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl p-8 border border-white/10 text-center">
        <h3 className="text-xl font-bold mb-2">Budget Tips 💡</h3>
        <p className="text-gray-300">Follow the 50/30/20 rule: 50% needs, 30% wants, 20% savings</p>
      </div>

      {/* Edit Modal */}
      {showModal && editingBudget && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl p-6 border border-white/20 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4 capitalize">
              Edit {editingBudget.category} Budget
            </h2>
            <input
              type="number"
              value={editingBudget.limit}
              onChange={e => setEditingBudget({ ...editingBudget, limit: parseFloat(e.target.value) || 0 })}
              className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <div className="flex gap-3">
              <button onClick={saveEdit}
                className="flex-1 py-2 bg-blue-500 rounded-lg hover:bg-blue-600 transition">Save</button>
              <button onClick={() => setShowModal(false)}
                className="flex-1 py-2 bg-gray-600 rounded-lg hover:bg-gray-700 transition">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
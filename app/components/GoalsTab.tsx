"use client";
import { useState } from "react";

export interface Goal {
  id: number;
  name: string;
  target: number;
  current: number;
  deadline?: string;
}

interface GoalsTabProps {
  goals: Goal[];
  onDelete: (id: number) => void;
  onUpdateProgress: (id: number, amount: number) => void;
  onAddGoal: (name: string, target: number) => void;
  formatCurrency: (v: number) => string;
}

export default function GoalsTab({
  goals, onDelete, onUpdateProgress, onAddGoal, formatCurrency,
}: GoalsTabProps) {
  const [showModal, setShowModal] = useState(false);
  const [goalName, setGoalName] = useState("");
  const [goalTarget, setGoalTarget] = useState("");

  const handleAdd = () => {
    if (!goalName || !goalTarget || isNaN(parseFloat(goalTarget))) return;
    onAddGoal(goalName, parseFloat(goalTarget));
    setGoalName("");
    setGoalTarget("");
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals.map(goal => {
          const pct = (goal.current / goal.target) * 100;
          return (
            <div key={goal.id}
              className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 hover:border-white/20 transition">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">{goal.name}</h3>
                <button onClick={() => onDelete(goal.id)}
                  className="p-2 rounded bg-red-500/20 hover:bg-red-500/40 text-red-400 transition">
                  ✕
                </button>
              </div>

              <div className="space-y-3">
                <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                  <div
                    className="h-3 rounded-full bg-gradient-to-r from-purple-400 to-purple-600 transition-all duration-500"
                    style={{ width: `${Math.min(pct, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-sm">
                  <span>Progress: <span className="font-bold">{formatCurrency(goal.current)}</span></span>
                  <span>Target: <span className="font-bold">{formatCurrency(goal.target)}</span></span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={`text-sm font-bold ${pct >= 100 ? "text-green-400" : "text-gray-400"}`}>
                    {pct.toFixed(1)}% Complete
                  </span>
                  <span className="text-xs text-gray-400">
                    Remaining: {formatCurrency(goal.target - goal.current)}
                  </span>
                </div>

                {pct < 100 && (
                  <div className="mt-4">
                    <label className="text-xs text-gray-400 mb-1 block">Add Progress</label>
                    <div className="flex gap-2">
                      <input
                        id={`goal-input-${goal.id}`}
                        type="number"
                        placeholder="Amount"
                        className="flex-1 px-3 py-1 rounded-lg bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                      />
                      <button
                        onClick={() => {
                          const input = document.getElementById(`goal-input-${goal.id}`) as HTMLInputElement;
                          const val = parseFloat(input.value);
                          if (!isNaN(val)) { onUpdateProgress(goal.id, val); input.value = ""; }
                        }}
                        className="px-3 py-1 bg-purple-500 rounded-lg text-sm hover:bg-purple-600 transition"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                )}

                {pct >= 100 && (
                  <p className="text-green-400 text-sm font-bold text-center mt-2">🎉 Goal Achieved!</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <button
        onClick={() => setShowModal(true)}
        className="w-full py-4 bg-gradient-to-r from-purple-400 to-purple-500 text-white font-semibold rounded-2xl hover:shadow-lg transition hover:scale-105"
      >
        + Create New Financial Goal
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl p-6 border border-white/20 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">Create New Goal</h2>
            <div className="space-y-4">
              <input
                type="text" placeholder="Goal Name" value={goalName}
                onChange={e => setGoalName(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
              <input
                type="number" placeholder="Target Amount (₹)" value={goalTarget}
                onChange={e => setGoalTarget(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
              <div className="flex gap-3">
                <button onClick={handleAdd}
                  className="flex-1 py-2 bg-purple-500 rounded-lg hover:bg-purple-600 transition">
                  Create
                </button>
                <button onClick={() => setShowModal(false)}
                  className="flex-1 py-2 bg-gray-600 rounded-lg hover:bg-gray-700 transition">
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
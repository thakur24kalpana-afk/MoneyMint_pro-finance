    interface TransactionFormProps {
  text: string; setText: (v: string) => void;
  amount: string; setAmount: (v: string) => void;
  category: string; setCategory: (v: string) => void;
  type: "income" | "expense"; setType: (v: "income" | "expense") => void;
  onAdd: () => void;
}

export default function TransactionForm({
  text, setText, amount, setAmount,
  category, setCategory, type, setType, onAdd,
}: TransactionFormProps) {
  return (
    <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
      <h3 className="text-lg font-semibold mb-4">Add Transaction</h3>
      <div className="space-y-4">

        <div>
          <label className="block text-xs font-medium text-gray-300 mb-1">Type</label>
          <div className="flex gap-2">
            <button onClick={() => setType("expense")}
              className={`flex-1 py-2 rounded-lg font-medium transition ${type === "expense" ? "bg-red-500 text-white" : "bg-white/10 text-gray-400 hover:bg-white/20"}`}>
              Expense
            </button>
            <button onClick={() => setType("income")}
              className={`flex-1 py-2 rounded-lg font-medium transition ${type === "income" ? "bg-green-500 text-white" : "bg-white/10 text-gray-400 hover:bg-white/20"}`}>
              Income
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-300 mb-1">Description</label>
          <input placeholder="e.g., Grocery shopping" value={text} onChange={e => setText(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400" />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-300 mb-1">Amount (₹)</label>
          <input placeholder="0.00" type="number" value={amount} onChange={e => setAmount(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400" />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-300 mb-1">Category</label>
          <select value={category} onChange={e => setCategory(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-green-400">
            <option value="food">🍔 Food & Dining</option>
            <option value="transport">🚗 Transport</option>
            <option value="shopping">🛍️ Shopping</option>
            <option value="entertainment">🎬 Entertainment</option>
            <option value="bills">📄 Bills & Utilities</option>
            <option value="healthcare">🏥 Healthcare</option>
          </select>
        </div>

        <button onClick={onAdd}
          className="w-full py-2 bg-gradient-to-r from-green-400 to-emerald-500 text-white font-semibold rounded-lg hover:shadow-lg transition hover:scale-105">
          + Add Transaction
        </button>

      </div>
    </div>
  );
}
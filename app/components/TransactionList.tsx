interface Transaction {
  id: number;
  text: string;
  date: string;
  category: string;
  type: "income" | "expense";
  amount: number;
}

interface TransactionListProps {
  transactions: Transaction[];
  searchFilter: string; setSearchFilter: (v: string) => void;
  monthFilter: string; setMonthFilter: (v: string) => void;
  onDelete: (id: number) => void;
  formatCurrency: (v: number) => string;
}

export default function TransactionList({
  transactions, searchFilter, setSearchFilter,
  monthFilter, setMonthFilter, onDelete, formatCurrency,
}: TransactionListProps) {
  const filtered = transactions.filter(t =>
    t.text.toLowerCase().includes(searchFilter.toLowerCase()) &&
    t.date.startsWith(monthFilter)
  );

  return (
    <div className="lg:col-span-2 bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
      <div className="mb-4 flex flex-col sm:flex-row gap-3 justify-between">
        <h3 className="text-lg font-semibold">Recent Transactions</h3>
        <div className="flex gap-2">
          <input placeholder="Search..." value={searchFilter} onChange={e => setSearchFilter(e.target.value)}
            className="px-3 py-1 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-green-400" />
          <input type="month" value={monthFilter} onChange={e => setMonthFilter(e.target.value)}
            className="px-3 py-1 rounded-lg bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:ring-2 focus:ring-green-400" />
        </div>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {filtered.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No transactions found</p>
        ) : (
          filtered.map(t => (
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
                <button onClick={() => onDelete(t.id)}
                  className="p-1 rounded bg-red-500/20 hover:bg-red-500/40 text-red-400 opacity-0 group-hover:opacity-100 transition">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M9 2a1 1 0 0 0-.894.553L7.382 4H4a1 1 0 0 0 0 2v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V6a1 1 0 0 0 0-2h-3.382l-.724-1.447A1 1 0 0 0 11 2H9zM7 8a1 1 0 0 1 2 0v6a1 1 0 0 1-2 0V8zm5-1a1 1 0 0 0-1 1v6a1 1 0 0 0 2 0V8a1 1 0 0 0-1-1z" clipRule="evenodd"/>
                  </svg>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
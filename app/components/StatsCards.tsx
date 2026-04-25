interface StatsCardsProps {
  balance: number;
  income: number;
  expense: number;
  savingsRate: string;
  formatCurrency: (v: number) => string;
}

export default function StatsCards({ balance, income, expense, savingsRate, formatCurrency }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 backdrop-blur-md rounded-2xl p-6 border border-blue-400/30 hover:border-blue-400/50 transition-all hover:scale-105">
        <p className="text-gray-300 text-xs font-medium mb-1 uppercase">Total Balance</p>
        <h3 className="text-2xl font-bold">{formatCurrency(balance)}</h3>
        <p className={`text-xs mt-1 ${balance >= 0 ? "text-green-400" : "text-red-400"}`}>
          {balance >= 0 ? "📈 Positive" : "📉 Negative"}
        </p>
      </div>

      <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 backdrop-blur-md rounded-2xl p-6 border border-green-400/30 hover:border-green-400/50 transition-all hover:scale-105">
        <p className="text-gray-300 text-xs font-medium mb-1 uppercase">Total Income</p>
        <h3 className="text-2xl font-bold text-green-400">{formatCurrency(income)}</h3>
        <p className="text-xs text-green-300 mt-1">All time</p>
      </div>

      <div className="bg-gradient-to-br from-red-500/20 to-rose-600/20 backdrop-blur-md rounded-2xl p-6 border border-red-400/30 hover:border-red-400/50 transition-all hover:scale-105">
        <p className="text-gray-300 text-xs font-medium mb-1 uppercase">Total Expenses</p>
        <h3 className="text-2xl font-bold text-red-400">{formatCurrency(expense)}</h3>
        <p className="text-xs text-red-300 mt-1">Track your spending</p>
      </div>

      <div className="bg-gradient-to-br from-purple-500/20 to-violet-600/20 backdrop-blur-md rounded-2xl p-6 border border-purple-400/30 hover:border-purple-400/50 transition-all hover:scale-105">
        <p className="text-gray-300 text-xs font-medium mb-1 uppercase">Savings Rate</p>
        <h3 className="text-2xl font-bold text-purple-400">{savingsRate}%</h3>
        <p className="text-xs text-purple-300 mt-1">Of income saved</p>
      </div>
    </div>
  );
}
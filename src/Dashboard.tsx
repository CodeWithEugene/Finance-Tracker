import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { toast } from "sonner";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export function Dashboard() {
  const transactions = useQuery(api.finance.getTransactions) || [];
  const netWorthData = useQuery(api.finance.getNetWorthData);
  const addTransaction = useMutation(api.finance.addTransaction);
  const addAsset = useMutation(api.finance.addAsset);
  const addLiability = useMutation(api.finance.addLiability);

  const [activeTab, setActiveTab] = useState<"transactions" | "networth" | "summary">("transactions");

  const monthlyIncome = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpenses = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  // Process transactions for monthly data
  const getMonthlyData = () => {
    const monthlyData: Record<string, { expenses: number; income: number }> = {};
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    // Initialize last 6 months
    for (let d = new Date(sixMonthsAgo); d <= now; d.setMonth(d.getMonth() + 1)) {
      const monthKey = d.toLocaleString('default', { month: 'short', year: '2-digit' });
      monthlyData[monthKey] = { expenses: 0, income: 0 };
    }

    // Fill in transaction data
    transactions.forEach(transaction => {
      const date = new Date(transaction.date);
      if (date >= sixMonthsAgo) {
        const monthKey = date.toLocaleString('default', { month: 'short', year: '2-digit' });
        if (transaction.type === 'expense') {
          monthlyData[monthKey].expenses += transaction.amount;
        } else {
          monthlyData[monthKey].income += transaction.amount;
        }
      }
    });

    return monthlyData;
  };

  const monthlyData = getMonthlyData();
  const labels = Object.keys(monthlyData);

  const expensesChartData = {
    labels,
    datasets: [
      {
        label: 'Income',
        data: labels.map(month => monthlyData[month].income),
        borderColor: '#4ade80',
        backgroundColor: '#4ade8080',
      },
      {
        label: 'Expenses',
        data: labels.map(month => monthlyData[month].expenses),
        borderColor: '#ef4444',
        backgroundColor: '#ef444480',
      },
    ],
  };

  const netWorthChartData = {
    labels,
    datasets: [
      {
        label: 'Net Worth',
        data: labels.map(() => netWorthData?.netWorth || 0),
        borderColor: '#D4B88E',
        backgroundColor: '#D4B88E80',
        tension: 0.4,
      },
    ],
  };

  const chartOptions: ChartOptions<'bar' | 'line'> = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
    },
    scales: {
      y: {
        type: 'linear' as const,
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return '$' + value.toLocaleString();
          },
        },
      },
    },
  };

  const handleAddTransaction = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    
    try {
      await addTransaction({
        amount: parseFloat(formData.get("amount") as string),
        type: formData.get("type") as "income" | "expense",
        category: formData.get("category") as string,
        description: formData.get("description") as string,
        date: Date.now(),
      });
      form.reset();
      toast.success("Transaction added");
    } catch (error) {
      toast.error("Failed to add transaction");
    }
  };

  const handleAddAsset = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    
    try {
      await addAsset({
        name: formData.get("name") as string,
        value: parseFloat(formData.get("value") as string),
        type: formData.get("type") as string,
      });
      form.reset();
      toast.success("Asset added");
    } catch (error) {
      toast.error("Failed to add asset");
    }
  };

  const handleAddLiability = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    
    try {
      await addLiability({
        name: formData.get("name") as string,
        amount: parseFloat(formData.get("amount") as string),
        type: formData.get("type") as string,
      });
      form.reset();
      toast.success("Liability added");
    } catch (error) {
      toast.error("Failed to add liability");
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="metric-card">
          <h3 className="text-sm font-medium text-gray-500 mb-3">Monthly Income</h3>
          <p className="text-3xl font-semibold text-[#2D2E2E]">
            ${monthlyIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
          <div className="h-1 w-full bg-[#EAE7DC] rounded-full mt-4">
            <div className="h-1 bg-green-400 rounded-full" style={{ width: '70%' }}></div>
          </div>
        </div>
        <div className="metric-card">
          <h3 className="text-sm font-medium text-gray-500 mb-3">Monthly Expenses</h3>
          <p className="text-3xl font-semibold text-[#2D2E2E]">
            ${monthlyExpenses.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
          <div className="h-1 w-full bg-[#EAE7DC] rounded-full mt-4">
            <div className="h-1 bg-red-400 rounded-full" style={{ width: '40%' }}></div>
          </div>
        </div>
        <div className="metric-card">
          <h3 className="text-sm font-medium text-gray-500 mb-3">Net Worth</h3>
          <p className="text-3xl font-semibold text-[#2D2E2E]">
            ${(netWorthData?.netWorth || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
          <div className="h-1 w-full bg-[#EAE7DC] rounded-full mt-4">
            <div className="h-1 bg-[#D4B88E] rounded-full" style={{ width: '85%' }}></div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-4 p-1 bg-[#EAE7DC] bg-opacity-30 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab("transactions")}
          className={`tab-button ${activeTab === "transactions" ? "active" : ""}`}
        >
          Transactions
        </button>
        <button
          onClick={() => setActiveTab("networth")}
          className={`tab-button ${activeTab === "networth" ? "active" : ""}`}
        >
          Net Worth
        </button>
        <button
          onClick={() => setActiveTab("summary")}
          className={`tab-button ${activeTab === "summary" ? "active" : ""}`}
        >
          Summary
        </button>
      </div>

      {/* Content */}
      {activeTab === "summary" ? (
        <div className="space-y-8">
          <div className="card p-8">
            <h3 className="text-xl font-semibold mb-6">Monthly Income & Expenses</h3>
            <div className="h-[400px]">
              <Bar data={expensesChartData} options={chartOptions} />
            </div>
          </div>
          <div className="card p-8">
            <h3 className="text-xl font-semibold mb-6">Net Worth Trend</h3>
            <div className="h-[400px]">
              <Line data={netWorthChartData} options={chartOptions} />
            </div>
          </div>
        </div>
      ) : activeTab === "transactions" ? (
        <div className="space-y-8">
          {/* Add Transaction Form */}
          <div className="card p-8">
            <h3 className="text-xl font-semibold mb-6">New Transaction</h3>
            <form onSubmit={handleAddTransaction} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <input
                  type="number"
                  name="amount"
                  placeholder="Amount"
                  step="0.01"
                  required
                  className="input"
                />
                <select name="type" required className="input">
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
                <input
                  type="text"
                  name="category"
                  placeholder="Category"
                  required
                  className="input"
                />
                <input
                  type="text"
                  name="description"
                  placeholder="Description"
                  required
                  className="input"
                />
              </div>
              <button type="submit" className="btn-primary">
                Add Transaction
              </button>
            </form>
          </div>

          {/* Transactions List */}
          <div className="card p-8">
            <h3 className="text-xl font-semibold mb-6">Recent Transactions</h3>
            <div className="space-y-4">
              {transactions.map((transaction) => (
                <div
                  key={transaction._id}
                  className="flex justify-between items-center p-4 rounded-lg bg-[#F8F7F4] hover:bg-[#EAE7DC] transition-colors duration-200"
                >
                  <div>
                    <p className="font-medium text-[#2D2E2E]">{transaction.description}</p>
                    <p className="text-sm text-gray-500 mt-1">{transaction.category}</p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-lg font-semibold ${
                        transaction.type === "income"
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {transaction.type === "income" ? "+" : "-"}$
                      {transaction.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {new Date(transaction.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Add Asset Form */}
          <div className="card p-8">
            <h3 className="text-xl font-semibold mb-6">New Asset</h3>
            <form onSubmit={handleAddAsset} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <input
                  type="text"
                  name="name"
                  placeholder="Asset Name"
                  required
                  className="input"
                />
                <input
                  type="number"
                  name="value"
                  placeholder="Value"
                  step="0.01"
                  required
                  className="input"
                />
                <input
                  type="text"
                  name="type"
                  placeholder="Type (e.g., Cash, Investment)"
                  required
                  className="input"
                />
              </div>
              <button type="submit" className="btn-primary">
                Add Asset
              </button>
            </form>
          </div>

          {/* Add Liability Form */}
          <div className="card p-8">
            <h3 className="text-xl font-semibold mb-6">New Liability</h3>
            <form onSubmit={handleAddLiability} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <input
                  type="text"
                  name="name"
                  placeholder="Liability Name"
                  required
                  className="input"
                />
                <input
                  type="number"
                  name="amount"
                  placeholder="Amount"
                  step="0.01"
                  required
                  className="input"
                />
                <input
                  type="text"
                  name="type"
                  placeholder="Type (e.g., Loan, Credit Card)"
                  required
                  className="input"
                />
              </div>
              <button type="submit" className="btn-primary">
                Add Liability
              </button>
            </form>
          </div>

          {/* Net Worth Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="card p-8">
              <h3 className="text-xl font-semibold mb-6">Assets</h3>
              <div className="space-y-4">
                {netWorthData?.assets.map((asset) => (
                  <div
                    key={asset._id}
                    className="flex justify-between items-center p-4 rounded-lg bg-[#F8F7F4] hover:bg-[#EAE7DC] transition-colors duration-200"
                  >
                    <div>
                      <p className="font-medium text-[#2D2E2E]">{asset.name}</p>
                      <p className="text-sm text-gray-500 mt-1">{asset.type}</p>
                    </div>
                    <p className="text-lg font-semibold text-green-600">
                      ${asset.value.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-8">
              <h3 className="text-xl font-semibold mb-6">Liabilities</h3>
              <div className="space-y-4">
                {netWorthData?.liabilities.map((liability) => (
                  <div
                    key={liability._id}
                    className="flex justify-between items-center p-4 rounded-lg bg-[#F8F7F4] hover:bg-[#EAE7DC] transition-colors duration-200"
                  >
                    <div>
                      <p className="font-medium text-[#2D2E2E]">{liability.name}</p>
                      <p className="text-sm text-gray-500 mt-1">{liability.type}</p>
                    </div>
                    <p className="text-lg font-semibold text-red-600">
                      ${liability.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

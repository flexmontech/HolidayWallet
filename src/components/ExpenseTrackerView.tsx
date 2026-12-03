import React, { useMemo, useState } from 'react';
import { Edit2, Plus, Receipt, Search, Trash2, X } from 'lucide-react';
import {
  ALL_CATEGORIES,
  ExpenseCategory,
  ExpenseItem,
  FinancialSummary,
  HolidayWalletState,
} from '../types';
import { formatCurrency } from '../utils/finance';

interface ExpenseTrackerViewProps {
  state: HolidayWalletState;
  summary: FinancialSummary;
  onAddExpense: (expense: Omit<ExpenseItem, 'id'>) => void;
  onUpdateExpense: (expense: ExpenseItem) => void;
  onDeleteExpense: (id: string) => void;
}

export const ExpenseTrackerView: React.FC<ExpenseTrackerViewProps> = ({
  state,
  summary,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
}) => {
  const { currency, expenses } = state;
  const todayStr = new Date().toISOString().slice(0, 10);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ExpenseCategory>('ALL');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'amount_desc'>('date_desc');

  // Form modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(null);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>(ExpenseCategory.FoodAndGroceries);
  const [date, setDate] = useState(todayStr);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const categoryExpenseTotals = useMemo(() => {
    return ALL_CATEGORIES.map((cat) => {
      const manualSum = expenses
        .filter((e) => e.category === cat)
        .reduce((sum, e) => sum + e.amount, 0);
      const count = expenses.filter((e) => e.category === cat).length;
      return {
        category: cat,
        manualSum,
        count,
      };
    });
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    return [...expenses]
      .filter((e) => {
        if (categoryFilter !== 'ALL' && e.category !== categoryFilter) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const match =
            e.description.toLowerCase().includes(q) ||
            e.category.toLowerCase().includes(q) ||
            (e.notes ?? '').toLowerCase().includes(q);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'amount_desc') return b.amount - a.amount;
        if (sortBy === 'date_asc') return a.date.localeCompare(b.date);
        return b.date.localeCompare(a.date);
      });
  }, [expenses, categoryFilter, searchQuery, sortBy]);

  const openAddModal = () => {
    setEditingExpense(null);
    setDescription('');
    setAmount('');
    setCategory(ExpenseCategory.FoodAndGroceries);
    setDate(todayStr);
    setNotes('');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (expense: ExpenseItem) => {
    setEditingExpense(expense);
    setDescription(expense.description);
    setAmount(String(expense.amount));
    setCategory(expense.category);
    setDate(expense.date);
    setNotes(expense.notes ?? '');
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!description.trim()) {
      setFormError('Please enter an expense description.');
      return;
    }
    const amt = parseFloat(amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setFormError('Please enter a valid amount greater than 0.');
      return;
    }

    if (editingExpense) {
      onUpdateExpense({
        ...editingExpense,
        description: description.trim(),
        amount: amt,
        category,
        date: date || todayStr,
        notes: notes.trim() || undefined,
      });
    } else {
      onAddExpense({
        description: description.trim(),
        amount: amt,
        category,
        date: date || todayStr,
        notes: notes.trim() || undefined,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2B241D]">
            Expense Tracker
          </h2>
          <p className="text-sm text-[#5C5044] mt-0.5">
            Record holiday purchases across categories. All entries update your dashboard immediately.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="gold-metallic-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Expense
        </button>
      </div>

      {/* Unified Spending Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-4">
          <div className="text-xs text-[#7A6C5E]">Logged Manual Expenses</div>
          <div className="font-mono-num text-2xl font-semibold text-[#2B241D] mt-1">
            {formatCurrency(summary.expensesTotal, currency)}
          </div>
          <div className="text-xs text-[#7A6C5E] mt-1">{expenses.length} recorded transactions</div>
        </div>

        <div className="rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-4">
          <div className="text-xs text-[#7A6C5E]">Purchased Gifts (from Gift Planner)</div>
          <div className="font-mono-num text-2xl font-semibold text-[#2B241D] mt-1">
            {formatCurrency(summary.purchasedGiftsTotal, currency)}
          </div>
          <div className="text-xs text-[#7A6C5E] mt-1">Included in overall Gifts spending</div>
        </div>

        <div className="rounded-2xl bg-[#F5E9DC]/70 border border-[#D6AD62]/70 p-4">
          <div className="text-xs text-[#5C5044]">Combined Total Holiday Spent</div>
          <div className="font-mono-num text-2xl font-semibold text-[#2B241D] mt-1">
            {formatCurrency(summary.totalSpent, currency)}
          </div>
          <div className="text-xs text-[#5C5044] mt-1 font-mono-num">
            {formatCurrency(summary.remainingBalance, currency)} remaining of budget
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Totals Breakdown */}
        <div className="lg:col-span-4 rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-5 self-start">
          <h3 className="font-display text-xl font-bold text-[#2B241D] mb-1">
            Category Totals
          </h3>
          <p className="text-xs text-[#7A6C5E] mb-4">
            Manual expense totals by category (click to filter)
          </p>
          <div className="divide-y divide-[#E9D6B9]/60">
            {categoryExpenseTotals.map((item) => {
              const active = categoryFilter === item.category;
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() =>
                    setCategoryFilter(active ? 'ALL' : item.category)
                  }
                  className={`w-full py-2.5 px-2.5 flex items-center justify-between text-left rounded-lg transition-colors cursor-pointer ${
                    active ? 'bg-[#F5E9DC]' : 'hover:bg-[#F5E9DC]/45'
                  }`}
                >
                  <div>
                    <div className="text-sm font-medium text-[#2B241D]">{item.category}</div>
                    <div className="text-[11px] text-[#7A6C5E]">
                      {item.count} {item.count === 1 ? 'entry' : 'entries'}
                    </div>
                  </div>
                  <span className="font-mono-num text-sm font-semibold text-[#2B241D]">
                    {formatCurrency(item.manualSum, currency)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Transaction List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-[#7A6C5E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search expenses or notes..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#E9D6B9] text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | ExpenseCategory)}
              className="px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#E9D6B9] text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
            >
              <option value="ALL">All Categories</option>
              {ALL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'date_desc' | 'date_asc' | 'amount_desc')
              }
              className="px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#E9D6B9] text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
            >
              <option value="date_desc">Newest First</option>
              <option value="date_asc">Oldest First</option>
              <option value="amount_desc">Highest Amount</option>
            </select>
          </div>

          <div className="rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] overflow-hidden">
            {filteredExpenses.length === 0 ? (
              <div className="p-10 text-center">
                <Receipt className="w-8 h-8 text-[#D6AD62] mx-auto mb-3" />
                <h3 className="font-display text-xl font-bold text-[#2B241D]">
                  {expenses.length === 0 ? 'No expenses logged yet' : 'No matching expenses'}
                </h3>
                <p className="text-sm text-[#5C5044] mt-1 mb-4">
                  {expenses.length === 0
                    ? 'Record groceries, travel tickets, decorations, or dining expenses here.'
                    : 'Try clearing your search or category filter.'}
                </p>
                {expenses.length === 0 && (
                  <button
                    type="button"
                    onClick={openAddModal}
                    className="gold-metallic-btn px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
                  >
                    Record First Expense
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E9D6B9] bg-[#F5E9DC]/55 text-xs font-semibold text-[#5C5044]">
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Description</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9D6B9]/60 text-sm">
                    {filteredExpenses.map((exp) => (
                      <tr key={exp.id} className="hover:bg-[#F5E9DC]/30 transition-colors">
                        <td className="py-3 px-4 font-mono-num text-xs text-[#5C5044] whitespace-nowrap">
                          {exp.date}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#2B241D]">{exp.description}</div>
                          {exp.notes && (
                            <div className="text-xs text-[#7A6C5E] mt-0.5">{exp.notes}</div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#5C5044] whitespace-nowrap">
                          {exp.category}
                        </td>
                        <td className="py-3 px-4 text-right font-mono-num font-semibold text-[#2B241D] whitespace-nowrap">
                          {formatCurrency(exp.amount, currency)}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditModal(exp)}
                              aria-label={`Edit ${exp.description}`}
                              className="p-1.5 rounded-lg text-[#5C5044] hover:bg-[#E9D6B9]/50 cursor-pointer"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteExpense(exp.id)}
                              aria-label={`Delete ${exp.description}`}
                              className="p-1.5 rounded-lg text-[#8C2D38] hover:bg-[#E8C2C4]/45 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit Expense Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241D]/35 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#E9D6B9]/70">
              <h3 className="font-display text-2xl font-bold text-[#2B241D]">
                {editingExpense ? 'Edit Expense' : 'Record Holiday Expense'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#7A6C5E] hover:bg-[#F5E9DC] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              {formError && (
                <div className="rounded-xl bg-[#E8C2C4]/45 border border-[#E8C2C4] px-4 py-2.5 text-sm text-[#7A232E]">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-[#2B241D] mb-1.5">
                  Description
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., Holiday dinner roast & produce"
                  className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#2B241D] mb-1.5">
                    Amount ({currency})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm font-mono-num text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#2B241D] mb-1.5">
                    Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm font-mono-num text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#2B241D] mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                  className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                >
                  {ALL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#2B241D] mb-1.5">
                  Notes (optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional note or merchant"
                  className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                />
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-[#E9D6B9]/70">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E9D6B9] text-sm font-medium text-[#5C5044] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="gold-metallic-btn px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer"
                >
                  {editingExpense ? 'Save Changes' : 'Add Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

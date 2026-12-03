import React, { useEffect, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { ExpenseCategory, FinancialSummary, HolidayWalletState } from '../types';
import { formatCurrency } from '../utils/finance';

interface BudgetPlannerViewProps {
  state: HolidayWalletState;
  summary: FinancialSummary;
  onUpdateTotalBudget: (budget: number) => void;
  onUpdateCategoryAllocation: (category: ExpenseCategory, amount: number) => void;
}

export const BudgetPlannerView: React.FC<BudgetPlannerViewProps> = ({
  state,
  summary,
  onUpdateTotalBudget,
  onUpdateCategoryAllocation,
}) => {
  const { currency } = state;
  const [budgetDraft, setBudgetDraft] = useState(String(state.totalBudget));
  const [budgetSavedNotice, setBudgetSavedNotice] = useState(false);

  useEffect(() => {
    setBudgetDraft(String(state.totalBudget));
  }, [state.totalBudget]);

  const handleBudgetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(budgetDraft);
    if (Number.isFinite(val) && val >= 0) {
      onUpdateTotalBudget(val);
      setBudgetSavedNotice(true);
      setTimeout(() => setBudgetSavedNotice(false), 2000);
    }
  };

  const isOverAllocated = summary.unallocatedBudget < 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2B241D]">
          Budget Planner
        </h2>
        <p className="text-sm text-[#5C5044] mt-0.5">
          Set your overall holiday ceiling and assign category limits. Actual spending is shown
          separately from planned gift commitments.
        </p>
      </div>

      {/* Overall Budget Card */}
      <div className="rounded-2xl bg-[#F5E9DC]/70 border border-[#D6AD62]/70 p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <form onSubmit={handleBudgetSubmit} className="lg:col-span-5 space-y-2">
            <label className="block text-xs font-semibold text-[#5C5044]">
              Overall Holiday Budget ({currency})
            </label>
            <div className="flex items-center gap-2.5">
              <input
                type="number"
                min="0"
                step="10"
                value={budgetDraft}
                onChange={(e) => setBudgetDraft(e.target.value)}
                className="w-full rounded-xl bg-[#FAF9F6] border border-[#D6AD62]/70 px-4 py-2.5 text-lg font-mono-num font-semibold text-[#2B241D] focus:outline-none focus:border-[#9A722A]"
              />
              <button
                type="submit"
                className="gold-metallic-btn px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Save Budget
              </button>
            </div>
            {budgetSavedNotice && (
              <p className="text-xs text-[#2E5A78] inline-flex items-center gap-1 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Budget updated
              </p>
            )}
          </form>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 lg:pt-0 lg:pl-6 lg:border-l border-[#E9D6B9]">
            <div>
              <div className="text-xs text-[#7A6C5E]">Allocated</div>
              <div className="font-mono-num text-lg font-semibold text-[#2B241D] mt-1">
                {formatCurrency(summary.totalAllocated, currency)}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#7A6C5E]">Unallocated</div>
              <div
                className={`font-mono-num text-lg font-semibold mt-1 ${
                  isOverAllocated ? 'text-[#8C2D38]' : 'text-[#2B241D]'
                }`}
              >
                {formatCurrency(summary.unallocatedBudget, currency)}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#7A6C5E]">Actual Spent</div>
              <div className="font-mono-num text-lg font-semibold text-[#2B241D] mt-1">
                {formatCurrency(summary.totalSpent, currency)}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#7A6C5E]">Remaining Funds</div>
              <div
                className={`font-mono-num text-lg font-semibold mt-1 ${
                  summary.remainingBalance < 0 ? 'text-[#8C2D38]' : 'text-[#2E5A78]'
                }`}
              >
                {formatCurrency(summary.remainingBalance, currency)}
              </div>
            </div>
          </div>
        </div>

        {/* Allocation mismatch notice */}
        {isOverAllocated && (
          <div className="mt-5 rounded-xl bg-[#E8C2C4]/50 border border-[#E8C2C4] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-[#7A232E]">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Your category allocations total {formatCurrency(summary.totalAllocated, currency)},
                which is {formatCurrency(Math.abs(summary.unallocatedBudget), currency)} above your
                overall holiday budget.
              </span>
            </div>
            <button
              type="button"
              onClick={() => onUpdateTotalBudget(summary.totalAllocated)}
              className="px-3 py-1.5 rounded-lg bg-[#FAF9F6] text-[#2B241D] text-xs font-semibold border border-[#E8C2C4] hover:bg-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Match Overall Budget
            </button>
          </div>
        )}
      </div>

      {/* Category Allocations Table/Cards */}
      <div className="rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E9D6B9] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="font-display text-xl font-bold text-[#2B241D]">
            Category Allocations vs Actual Spending
          </h3>
          <span className="text-xs text-[#7A6C5E]">
            Adjust any limit directly — calculations update live
          </span>
        </div>

        <div className="divide-y divide-[#E9D6B9]/70">
          {summary.byCategory.map((cat) => {
            const barWidth = Math.min(100, Math.max(0, cat.percentUsed));
            const approaching = !cat.isOver && cat.percentUsed >= 75;

            return (
              <div key={cat.category} className="p-5 sm:px-6 space-y-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="min-w-[180px]">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-semibold text-[#2B241D]">
                        {cat.category}
                      </span>
                      {cat.isOver && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8C2D38]">
                          <AlertCircle className="w-3.5 h-3.5" />
                          Over limit
                        </span>
                      )}
                      {approaching && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7D5618]">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          {cat.percentUsed.toFixed(0)}% used
                        </span>
                      )}
                    </div>
                    {cat.planned > 0 && (
                      <p className="text-xs text-[#2E5A78] mt-0.5 font-mono-num">
                        Includes {formatCurrency(cat.spent, currency)} actual +{' '}
                        {formatCurrency(cat.planned, currency)} planned gifts
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                    <div>
                      <label
                        htmlFor={`alloc-${cat.category}`}
                        className="block text-[11px] text-[#7A6C5E] mb-1"
                      >
                        Limit ({currency})
                      </label>
                      <input
                        id={`alloc-${cat.category}`}
                        type="number"
                        min="0"
                        step="10"
                        value={cat.allocated}
                        onChange={(e) => {
                          const parsed = parseFloat(e.target.value);
                          onUpdateCategoryAllocation(
                            cat.category,
                            Number.isFinite(parsed) && parsed >= 0 ? parsed : 0
                          );
                        }}
                        className="w-28 rounded-lg bg-white border border-[#E9D6B9] px-3 py-1.5 text-sm font-mono-num text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                      />
                    </div>

                    <div className="min-w-[95px]">
                      <div className="text-[11px] text-[#7A6C5E]">Actual Spent</div>
                      <div className="font-mono-num text-sm font-semibold text-[#2B241D] mt-1">
                        {formatCurrency(cat.spent, currency)}
                      </div>
                    </div>

                    <div className="min-w-[100px] text-right">
                      <div className="text-[11px] text-[#7A6C5E]">Remaining</div>
                      <div
                        className={`font-mono-num text-sm font-semibold mt-1 ${
                          cat.remaining < 0 ? 'text-[#8C2D38]' : 'text-[#2E5A78]'
                        }`}
                      >
                        {formatCurrency(cat.remaining, currency)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="h-2.5 w-full rounded-full bg-[#F5E9DC] overflow-hidden border border-[#E9D6B9]/60">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      cat.isOver
                        ? 'bg-[#C85A66]'
                        : approaching
                          ? 'bg-[#D6AD62]'
                          : 'gold-metallic-surface'
                    }`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

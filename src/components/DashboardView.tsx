import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  Gift,
  Plus,
  Receipt,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ALL_GIFT_STATUSES,
  AppView,
  FinancialSummary,
  GiftStatus,
  HolidayWalletState,
} from '../types';
import { formatCurrency, getGiftEffectiveActual, isGiftPurchased } from '../utils/finance';
import { QuickModalMode } from './QuickAddModal';

interface DashboardViewProps {
  state: HolidayWalletState;
  summary: FinancialSummary;
  onNavigate: (view: AppView) => void;
  onOpenQuickModal: (mode: QuickModalMode) => void;
}

const GIFT_STATUS_COLORS: Record<GiftStatus, string> = {
  [GiftStatus.Idea]: '#D9C8DE',
  [GiftStatus.Planned]: '#BFD3E2',
  [GiftStatus.Purchased]: '#E9D6B9',
  [GiftStatus.Wrapped]: '#D6AD62',
  [GiftStatus.Delivered]: '#A8823B',
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  summary,
  onNavigate,
  onOpenQuickModal,
}) => {
  const { currency } = state;

  const statusMeta = (() => {
    switch (summary.healthStatus) {
      case 'over':
        return {
          label: 'Over Budget',
          detail: `Spending has reached ${summary.percentUsed.toFixed(1)}% of your holiday budget (${formatCurrency(
            Math.abs(summary.remainingBalance),
            currency
          )} over limit). Review allocations or plan your recovery in January Reset.`,
          bg: 'bg-[#E8C2C4]/45',
          border: 'border-[#E8C2C4]',
          text: 'text-[#7A232E]',
          icon: AlertCircle,
        };
      case 'near':
        return {
          label: 'Approaching Budget Limit (90%+)',
          detail: `You have used ${summary.percentUsed.toFixed(1)}% of your holiday budget. Only ${formatCurrency(
            summary.remainingBalance,
            currency
          )} remains before reaching your total limit.`,
          bg: 'bg-[#F3D8C7]/55',
          border: 'border-[#E0B094]',
          text: 'text-[#7D3A1F]',
          icon: AlertTriangle,
        };
      case 'approaching':
        return {
          label: 'Approaching Budget Limit (75%+)',
          detail: `You have used ${summary.percentUsed.toFixed(1)}% of your holiday budget. Keep an eye on upcoming planned gifts (${formatCurrency(
            summary.plannedSpending,
            currency
          )}).`,
          bg: 'bg-[#E9D6B9]/55',
          border: 'border-[#D6AD62]',
          text: 'text-[#6B4B16]',
          icon: AlertTriangle,
        };
      default:
        return {
          label: 'Within Budget',
          detail: `You have used ${summary.percentUsed.toFixed(1)}% of your holiday budget with ${formatCurrency(
            summary.remainingBalance,
            currency
          )} still available.`,
          bg: 'bg-[#BFD3E2]/45',
          border: 'border-[#BFD3E2]',
          text: 'text-[#244A64]',
          icon: ShieldCheck,
        };
    }
  })();

  const StatusIcon = statusMeta.icon;

  // Gift status counts for SVG segmented ring
  const giftCounts = ALL_GIFT_STATUSES.map((status) => ({
    status,
    count: state.gifts.filter((g) => g.status === status).length,
    color: GIFT_STATUS_COLORS[status],
  }));
  const totalGiftsCount = state.gifts.length;

  // Recent expenses (newest first)
  const recentExpenses = [...state.expenses]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  // Pending gifts (Idea / Planned)
  const pendingGifts = state.gifts.filter((g) => !isGiftPurchased(g)).slice(0, 5);

  // Active categories for chart (show categories that have allocation > 0 or spent > 0)
  const chartCategories = summary.byCategory.filter((c) => c.allocated > 0 || c.spent > 0);
  const maxCategoryValue = Math.max(
    1,
    ...chartCategories.map((c) => Math.max(c.allocated, c.spent + c.planned))
  );

  // SVG ring geometry
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  return (
    <div className="space-y-6">
      {/* Quick Add Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-[#F5E9DC]/70 border border-[#E9D6B9] p-4 sm:p-5">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#2B241D]">
            Seasonal Financial Overview
          </h2>
          <p className="text-xs sm:text-sm text-[#5C5044] mt-0.5">
            Track real-time expenses, gift commitments, and remaining holiday funds.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenQuickModal('expense')}
            className="gold-metallic-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Expense
          </button>
          <button
            type="button"
            onClick={() => onOpenQuickModal('gift')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#FAF9F6] border border-[#D6AD62]/70 text-[#2B241D] hover:bg-[#E9D6B9]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Gift className="w-4 h-4 text-[#9A722A]" />
            Add Gift
          </button>
          <button
            type="button"
            onClick={() => onOpenQuickModal('budget')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium bg-[#FAF9F6] border border-[#E9D6B9] text-[#5C5044] hover:text-[#2B241D] hover:bg-[#FAF9F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Update Budget
          </button>
        </div>
      </div>

      {/* Budget Status & Threshold Warning Banner */}
      <div
        className={`rounded-2xl border px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${statusMeta.bg} ${statusMeta.border} ${statusMeta.text}`}
      >
        <div className="flex items-start gap-3">
          <StatusIcon className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-semibold">{statusMeta.label}</div>
            <p className="text-xs sm:text-sm opacity-90 mt-0.5">{statusMeta.detail}</p>
          </div>
        </div>
        {summary.healthStatus === 'over' && (
          <button
            type="button"
            onClick={() => onNavigate(AppView.JanuaryReset)}
            className="px-3.5 py-2 rounded-lg bg-[#FAF9F6] text-[#2B241D] text-xs font-semibold border border-[#E8C2C4] hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open January Reset
          </button>
        )}
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Total Budget */}
        <div className="rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#7A6C5E]">
            <span>Total Holiday Budget</span>
            <button
              type="button"
              onClick={() => onOpenQuickModal('budget')}
              className="text-[#9A722A] hover:underline cursor-pointer"
            >
              Edit
            </button>
          </div>
          <div className="font-mono-num text-2xl sm:text-3xl font-semibold text-[#2B241D] mt-2">
            {formatCurrency(summary.totalBudget, currency)}
          </div>
          <p className="text-xs text-[#7A6C5E] mt-1.5">
            {formatCurrency(summary.totalAllocated, currency)} allocated across categories
          </p>
        </div>

        {/* Total Spent */}
        <div className="rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-5">
          <div className="text-xs font-medium text-[#7A6C5E]">Total Spent</div>
          <div className="font-mono-num text-2xl sm:text-3xl font-semibold text-[#2B241D] mt-2">
            {formatCurrency(summary.totalSpent, currency)}
          </div>
          <p className="text-xs text-[#7A6C5E] mt-1.5 font-mono-num">
            {formatCurrency(summary.expensesTotal, currency)} expenses ·{' '}
            {formatCurrency(summary.purchasedGiftsTotal, currency)} gifts
          </p>
        </div>

        {/* Planned / Committed */}
        <div className="rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-5">
          <div className="text-xs font-medium text-[#7A6C5E]">Planned Commitments</div>
          <div className="font-mono-num text-2xl sm:text-3xl font-semibold text-[#2B241D] mt-2">
            {formatCurrency(summary.plannedSpending, currency)}
          </div>
          <p className="text-xs text-[#7A6C5E] mt-1.5">
            {pendingGifts.length > 0
              ? `Unpurchased gifts (Idea & Planned)`
              : 'All listed gifts purchased'}
          </p>
        </div>

        {/* Remaining Balance */}
        <div className="rounded-2xl bg-[#F5E9DC]/65 border border-[#D6AD62]/70 p-5">
          <div className="text-xs font-medium text-[#5C5044]">Remaining Available Balance</div>
          <div
            className={`font-mono-num text-2xl sm:text-3xl font-semibold mt-2 ${
              summary.remainingBalance < 0 ? 'text-[#8C2D38]' : 'text-[#2B241D]'
            }`}
          >
            {formatCurrency(summary.remainingBalance, currency)}
          </div>
          <p className="text-xs text-[#5C5044] mt-1.5 font-mono-num">
            After planned gifts: {formatCurrency(summary.projectedBalance, currency)}
          </p>
        </div>

        {/* Percentage Used + Gold Progress Bar */}
        <div className="rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#7A6C5E]">
            <span>Percentage of Budget Used</span>
            <span className="font-mono-num text-[#2B241D] font-semibold">
              {summary.percentUsed.toFixed(1)}%
            </span>
          </div>
          <div className="mt-3 relative h-3.5 rounded-full bg-[#F5E9DC] border border-[#E9D6B9] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                summary.percentUsed >= 100
                  ? 'bg-[#C85A66]'
                  : 'gold-metallic-surface gold-progress-shimmer'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, summary.percentUsed))}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-[#7A6C5E] font-mono-num">
            <span>0%</span>
            <span>75% warn</span>
            <span>90%</span>
            <span>100%</span>
          </div>
        </div>

        {/* Days Until Christmas */}
        <div className="rounded-2xl bg-[#BFD3E2]/30 border border-[#BFD3E2] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#2E5A78]">
            <span>Holiday Countdown</span>
            <CalendarClock className="w-4 h-4" />
          </div>
          <div className="font-mono-num text-2xl sm:text-3xl font-semibold text-[#2B241D] mt-2">
            {summary.isChristmasDay
              ? 'Christmas Day'
              : `${summary.daysUntilChristmas} Days`}
          </div>
          <p className="text-xs text-[#2E5A78] mt-1.5">
            {summary.isChristmasDay
              ? 'Wishing you a calm, joyful celebration'
              : 'Remaining until December 25'}
          </p>
        </div>
      </div>

      {/* Charts Row: Category Spending vs Allocation + Gift Progress Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Bar Chart */}
        <div className="lg:col-span-7 rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h3 className="font-display text-xl font-bold text-[#2B241D]">
                Spending by Category
              </h3>
              <p className="text-xs text-[#7A6C5E]">
                Actual spent vs allocated limit across your holiday categories
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(AppView.BudgetPlanner)}
              className="text-xs font-semibold text-[#9A722A] hover:text-[#2B241D] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              Adjust Limits <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-4">
            {chartCategories.map((cat) => {
              const spentWidth = Math.min(100, (cat.spent / maxCategoryValue) * 100);
              const plannedWidth = Math.min(
                100 - spentWidth,
                (cat.planned / maxCategoryValue) * 100
              );
              const allocMarker = Math.min(100, (cat.allocated / maxCategoryValue) * 100);

              return (
                <div key={cat.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-medium text-[#2B241D]">{cat.category}</span>
                    <span className="font-mono-num text-xs text-[#5C5044]">
                      <strong className={cat.isOver ? 'text-[#8C2D38]' : 'text-[#2B241D]'}>
                        {formatCurrency(cat.spent, currency)}
                      </strong>{' '}
                      / {formatCurrency(cat.allocated, currency)}
                      {cat.planned > 0 && (
                        <span className="text-[#2E5A78]">
                          {' '}
                          (+{formatCurrency(cat.planned, currency)} planned)
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="relative h-3 rounded-full bg-[#F5E9DC] overflow-hidden">
                    <div
                      className={`h-full float-left transition-all duration-300 ${
                        cat.isOver ? 'bg-[#C85A66]' : 'gold-metallic-surface'
                      }`}
                      style={{ width: `${spentWidth}%` }}
                    />
                    {cat.planned > 0 && (
                      <div
                        className="h-full float-left bg-[#BFD3E2] transition-all duration-300"
                        style={{ width: `${plannedWidth}%` }}
                      />
                    )}
                    {cat.allocated > 0 && (
                      <div
                        title={`Allocated: ${formatCurrency(cat.allocated, currency)}`}
                        className="absolute top-0 bottom-0 w-0.5 bg-[#2B241D]/45"
                        style={{ left: `${allocMarker}%` }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Gift Status Ring Chart */}
        <div className="lg:col-span-5 rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="font-display text-xl font-bold text-[#2B241D]">Gift Progress</h3>
              <p className="text-xs text-[#7A6C5E]">
                Status breakdown across {totalGiftsCount} planned gifts
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(AppView.GiftPlanner)}
              className="text-xs font-semibold text-[#9A722A] hover:text-[#2B241D] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              Gift Planner <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {totalGiftsCount === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-[#5C5044] mb-3">No gifts added yet.</p>
              <button
                type="button"
                onClick={() => onOpenQuickModal('gift')}
                className="gold-metallic-btn px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Add First Gift
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-6 my-auto">
              <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 132 132" className="w-full h-full -rotate-90">
                  <circle
                    cx="66"
                    cy="66"
                    r={radius}
                    fill="none"
                    stroke="#F5E9DC"
                    strokeWidth="16"
                  />
                  {giftCounts.map((segment) => {
                    if (segment.count === 0) return null;
                    const dashLength = (segment.count / totalGiftsCount) * circumference;
                    const strokeDasharray = `${dashLength} ${circumference - dashLength}`;
                    const strokeDashoffset = -cumulativeOffset;
                    cumulativeOffset += dashLength;
                    return (
                      <circle
                        key={segment.status}
                        cx="66"
                        cy="66"
                        r={radius}
                        fill="none"
                        stroke={segment.color}
                        strokeWidth="16"
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={strokeDashoffset}
                      />
                    );
                  })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-mono-num text-2xl font-bold text-[#2B241D]">
                    {totalGiftsCount}
                  </span>
                  <span className="text-[11px] text-[#7A6C5E]">Gifts</span>
                </div>
              </div>

              <div className="w-full space-y-2">
                {giftCounts.map((item) => (
                  <div
                    key={item.status}
                    className="flex items-center justify-between text-xs sm:text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-sm shrink-0"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      <span className="text-[#5C5044]">{item.status}</span>
                    </div>
                    <span className="font-mono-num font-semibold text-[#2B241D]">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5 pt-4 border-t border-[#E9D6B9]/70 flex items-center justify-between text-xs text-[#5C5044]">
            <span>Purchased total</span>
            <span className="font-mono-num font-semibold text-[#2B241D]">
              {formatCurrency(summary.purchasedGiftsTotal, currency)}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Two-Column Summary Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Expenses */}
        <div className="rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#9A722A]" />
              <h3 className="font-display text-xl font-bold text-[#2B241D]">Recent Expenses</h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(AppView.ExpenseTracker)}
              className="text-xs font-semibold text-[#9A722A] hover:text-[#2B241D] cursor-pointer"
            >
              View All
            </button>
          </div>

          {recentExpenses.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-[#5C5044] mb-3">
                No expenses recorded yet. Start by logging your first holiday purchase.
              </p>
              <button
                type="button"
                onClick={() => onOpenQuickModal('expense')}
                className="gold-metallic-btn px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Log First Expense
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E9D6B9]/60">
              {recentExpenses.map((exp) => (
                <div key={exp.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#2B241D] truncate">
                      {exp.description}
                    </div>
                    <div className="text-xs text-[#7A6C5E] mt-0.5">
                      {exp.category} <span aria-hidden="true">·</span>{' '}
                      <span className="font-mono-num">{exp.date}</span>
                    </div>
                  </div>
                  <div className="font-mono-num text-sm font-semibold text-[#2B241D] shrink-0">
                    {formatCurrency(exp.amount, currency)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Gifts Checklist Preview */}
        <div className="rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Gift className="w-4 h-4 text-[#9A722A]" />
              <h3 className="font-display text-xl font-bold text-[#2B241D]">
                Upcoming Gifts to Buy
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(AppView.GiftPlanner)}
              className="text-xs font-semibold text-[#9A722A] hover:text-[#2B241D] cursor-pointer"
            >
              Open Checklist
            </button>
          </div>

          {pendingGifts.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-[#5C5044]">
                {totalGiftsCount === 0
                  ? 'Add recipients and gift ideas to start your shopping checklist.'
                  : 'Every gift on your list has been marked purchased or delivered.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E9D6B9]/60">
              {pendingGifts.map((gift) => (
                <div key={gift.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#2B241D] truncate">
                      {gift.description}
                    </div>
                    <div className="text-xs text-[#7A6C5E] mt-0.5">
                      For {gift.recipient} <span aria-hidden="true">·</span> {gift.status}
                    </div>
                  </div>
                  <div className="font-mono-num text-sm font-semibold text-[#2E5A78] shrink-0">
                    Est. {formatCurrency(getGiftEffectiveActual(gift), currency)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

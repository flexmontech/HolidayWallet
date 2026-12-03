import React, { useState } from 'react';
import { CalendarHeart, Info, Plus, Trash2 } from 'lucide-react';
import { FinancialSummary, HolidayWalletState, JanuaryRecoveryEntry, JanuaryResetPlan } from '../types';
import { formatCurrency } from '../utils/finance';

interface JanuaryResetViewProps {
  state: HolidayWalletState;
  summary: FinancialSummary;
  onUpdateJanuaryPlan: (updater: (prev: JanuaryResetPlan) => JanuaryResetPlan) => void;
}

export const JanuaryResetView: React.FC<JanuaryResetViewProps> = ({
  state,
  summary,
  onUpdateJanuaryPlan,
}) => {
  const { currency, januaryPlan } = state;
  const todayStr = new Date().toISOString().slice(0, 10);

  const [entryLabel, setEntryLabel] = useState('');
  const [entryAmount, setEntryAmount] = useState('');
  const [entryDate, setEntryDate] = useState(todayStr);
  const [entryError, setEntryError] = useState('');

  const projectedOverrun = summary.projectedBalance < 0 ? Math.abs(summary.projectedBalance) : 0;
  const targetAmount =
    januaryPlan.customTarget !== null ? Math.max(0, januaryPlan.customTarget) : projectedOverrun;

  const totalSaved = januaryPlan.savedEntries.reduce((sum, e) => sum + e.amount, 0);
  const remainingToGoal = Math.max(0, targetAmount - totalSaved);
  const progressPct =
    targetAmount > 0 ? Math.min(100, (totalSaved / targetAmount) * 100) : totalSaved > 0 ? 100 : 0;

  const periods = Math.max(1, januaryPlan.periods);
  const contributionPerPeriod = remainingToGoal > 0 ? remainingToGoal / periods : 0;

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    setEntryError('');
    const amt = parseFloat(entryAmount);
    if (!entryLabel.trim()) {
      setEntryError('Please enter a label for this savings contribution.');
      return;
    }
    if (!Number.isFinite(amt) || amt <= 0) {
      setEntryError('Please enter an amount greater than 0.');
      return;
    }

    const newEntry: JanuaryRecoveryEntry = {
      id: `rec-${Date.now()}`,
      label: entryLabel.trim(),
      amount: amt,
      date: entryDate || todayStr,
    };

    onUpdateJanuaryPlan((prev) => ({
      ...prev,
      savedEntries: [newEntry, ...prev.savedEntries],
    }));

    setEntryLabel('');
    setEntryAmount('');
  };

  const handleDeleteEntry = (id: string) => {
    onUpdateJanuaryPlan((prev) => ({
      ...prev,
      savedEntries: prev.savedEntries.filter((e) => e.id !== id),
    }));
  };

  const periodOptions = januaryPlan.cadence === 'weekly' ? [2, 4, 6, 8, 12] : [1, 2, 3, 4, 6];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2B241D]">
          January Reset
        </h2>
        <p className="text-sm text-[#5C5044] mt-0.5">
          Prepare a simple, calm post-holiday recovery plan based on your December spending.
        </p>
      </div>

      {/* Holiday Position Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-5">
          <div className="text-xs text-[#7A6C5E]">Total Holiday Spending</div>
          <div className="font-mono-num text-2xl font-semibold text-[#2B241D] mt-1.5">
            {formatCurrency(summary.totalSpent, currency)}
          </div>
          <p className="text-xs text-[#7A6C5E] mt-1">
            Expenses plus purchased gifts
          </p>
        </div>

        <div className="rounded-2xl bg-[#BFD3E2]/30 border border-[#BFD3E2] p-5">
          <div className="text-xs text-[#2E5A78]">Outstanding Planned Expenses</div>
          <div className="font-mono-num text-2xl font-semibold text-[#2B241D] mt-1.5">
            {formatCurrency(summary.plannedSpending, currency)}
          </div>
          <p className="text-xs text-[#2E5A78] mt-1">
            Unpurchased Idea &amp; Planned gifts
          </p>
        </div>

        <div
          className={`rounded-2xl border p-5 ${
            summary.projectedBalance < 0
              ? 'bg-[#E8C2C4]/40 border-[#E8C2C4]'
              : 'bg-[#F5E9DC]/70 border-[#D6AD62]/70'
          }`}
        >
          <div className="text-xs text-[#5C5044]">Final Projected Budget Position</div>
          <div
            className={`font-mono-num text-2xl font-semibold mt-1.5 ${
              summary.projectedBalance < 0 ? 'text-[#8C2D38]' : 'text-[#2B241D]'
            }`}
          >
            {summary.projectedBalance < 0 ? '-' : '+'}
            {formatCurrency(Math.abs(summary.projectedBalance), currency)}
          </div>
          <p className="text-xs text-[#5C5044] mt-1">
            {summary.projectedBalance < 0
              ? 'Projected budget overrun after planned gifts'
              : 'Projected remaining surplus within budget'}
          </p>
        </div>
      </div>

      {/* Recovery Target & Schedule Planner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <CalendarHeart className="w-5 h-5 text-[#9A722A]" />
            <h3 className="font-display text-xl font-bold text-[#2B241D]">
              January Recovery Target &amp; Cadence
            </h3>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-sm font-medium text-[#2B241D]">
                Optional January Recovery Target ({currency})
              </label>
              {projectedOverrun > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateJanuaryPlan((prev) => ({
                      ...prev,
                      customTarget: Math.round(projectedOverrun * 100) / 100,
                    }))
                  }
                  className="text-xs font-semibold text-[#9A722A] hover:underline cursor-pointer"
                >
                  Match Overrun ({formatCurrency(projectedOverrun, currency)})
                </button>
              )}
            </div>
            <input
              type="number"
              min="0"
              step="10"
              value={targetAmount}
              onChange={(e) => {
                const parsed = parseFloat(e.target.value);
                onUpdateJanuaryPlan((prev) => ({
                  ...prev,
                  customTarget: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0,
                }));
              }}
              className="w-full rounded-xl bg-white border border-[#E9D6B9] px-4 py-2.5 text-lg font-mono-num font-semibold text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
            />
            <p className="text-xs text-[#7A6C5E]">
              Choose how much you want to replenish or set aside in January.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#2B241D] mb-2">
                Savings Cadence
              </label>
              <div className="inline-flex w-full p-1 rounded-xl bg-[#F5E9DC] border border-[#E9D6B9]">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateJanuaryPlan((prev) => ({
                      ...prev,
                      cadence: 'weekly',
                      periods: prev.cadence === 'monthly' ? 4 : prev.periods,
                    }))
                  }
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    januaryPlan.cadence === 'weekly'
                      ? 'bg-[#FAF9F6] text-[#2B241D] shadow-sm'
                      : 'text-[#5C5044]'
                  }`}
                >
                  Weekly
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateJanuaryPlan((prev) => ({
                      ...prev,
                      cadence: 'monthly',
                      periods: prev.cadence === 'weekly' ? 2 : prev.periods,
                    }))
                  }
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    januaryPlan.cadence === 'monthly'
                      ? 'bg-[#FAF9F6] text-[#2B241D] shadow-sm'
                      : 'text-[#5C5044]'
                  }`}
                >
                  Monthly
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#2B241D] mb-2">
                Timeframe
              </label>
              <select
                value={januaryPlan.periods}
                onChange={(e) =>
                  onUpdateJanuaryPlan((prev) => ({
                    ...prev,
                    periods: Number(e.target.value) || 4,
                  }))
                }
                className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
              >
                {periodOptions.map((n) => (
                  <option key={n} value={n}>
                    {n} {januaryPlan.cadence === 'weekly' ? (n === 1 ? 'week' : 'weeks') : (n === 1 ? 'month' : 'months')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-xl bg-[#F5E9DC]/75 border border-[#D6AD62]/70 p-4">
            <div className="text-xs text-[#5C5044]">Suggested Contribution</div>
            <div className="font-mono-num text-2xl font-bold text-[#2B241D] mt-1">
              {formatCurrency(contributionPerPeriod, currency)}{' '}
              <span className="text-sm font-normal text-[#5C5044]">
                per {januaryPlan.cadence === 'weekly' ? 'week' : 'month'} for {periods}{' '}
                {januaryPlan.cadence === 'weekly'
                  ? periods === 1
                    ? 'week'
                    : 'weeks'
                  : periods === 1
                    ? 'month'
                    : 'months'}
              </span>
            </div>
            <p className="text-xs text-[#5C5044] mt-1 font-mono-num">
              Covers remaining {formatCurrency(remainingToGoal, currency)} needed to reach your{' '}
              {formatCurrency(targetAmount, currency)} target.
            </p>
          </div>
        </div>

        {/* Recovery Progress & Contributions */}
        <div className="lg:col-span-6 rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-6 space-y-5">
          <div>
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-xl font-bold text-[#2B241D]">
                Progress Toward Recovery Target
              </h3>
              <span className="font-mono-num text-sm font-semibold text-[#9A722A]">
                {progressPct.toFixed(0)}%
              </span>
            </div>

            <div className="mt-3 h-3.5 w-full rounded-full bg-[#F5E9DC] border border-[#E9D6B9] overflow-hidden">
              <div
                className="h-full rounded-full gold-metallic-surface gold-progress-shimmer transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="mt-2 flex items-center justify-between text-xs text-[#5C5044] font-mono-num">
              <span>Saved: {formatCurrency(totalSaved, currency)}</span>
              <span>Goal: {formatCurrency(targetAmount, currency)}</span>
            </div>
          </div>

          {/* Add Recovery Savings Entry */}
          <form onSubmit={handleAddEntry} className="space-y-3 pt-2 border-t border-[#E9D6B9]/70">
            <div className="text-sm font-semibold text-[#2B241D]">Log Recovery Transfer</div>
            {entryError && (
              <div className="rounded-lg bg-[#E8C2C4]/45 border border-[#E8C2C4] px-3 py-2 text-xs text-[#7A232E]">
                {entryError}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                type="text"
                value={entryLabel}
                onChange={(e) => setEntryLabel(e.target.value)}
                placeholder="e.g., Week 1 savings transfer"
                className="sm:col-span-5 rounded-xl bg-white border border-[#E9D6B9] px-3 py-2 text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
              />
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={entryAmount}
                onChange={(e) => setEntryAmount(e.target.value)}
                placeholder="Amount"
                className="sm:col-span-3 rounded-xl bg-white border border-[#E9D6B9] px-3 py-2 text-sm font-mono-num text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
              />
              <input
                type="date"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="sm:col-span-4 rounded-xl bg-white border border-[#E9D6B9] px-3 py-2 text-sm font-mono-num text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
              />
            </div>
            <button
              type="submit"
              className="gold-metallic-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Record Recovery Contribution
            </button>
          </form>

          {/* Saved Entries List */}
          <div className="pt-2 border-t border-[#E9D6B9]/70">
            {januaryPlan.savedEntries.length === 0 ? (
              <p className="text-xs text-[#7A6C5E] py-3">
                No recovery transfers recorded yet. Log your first contribution above as you build
                your January buffer.
              </p>
            ) : (
              <div className="divide-y divide-[#E9D6B9]/60 max-h-56 overflow-y-auto">
                {januaryPlan.savedEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="py-2.5 flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-[#2B241D] truncate">{entry.label}</div>
                      <div className="text-xs text-[#7A6C5E] font-mono-num">{entry.date}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono-num font-semibold text-[#2B241D]">
                        {formatCurrency(entry.amount, currency)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteEntry(entry.id)}
                        aria-label={`Delete ${entry.label}`}
                        className="p-1 rounded-md text-[#8C2D38] hover:bg-[#E8C2C4]/45 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Friendly Non-Advisory Disclaimer */}
      <div className="rounded-2xl bg-[#D9C8DE]/30 border border-[#D9C8DE] px-5 py-4 flex items-start gap-3 text-xs sm:text-sm text-[#4A3F52]">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <p>
          January Reset uses simple arithmetic based on your entered budget, expenses, and gifts to
          help you organize personal post-holiday savings. It is a practical planning tool and does
          not provide professional financial, tax, or investment advice.
        </p>
      </div>
    </div>
  );
};

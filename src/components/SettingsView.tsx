import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, HardDrive, RotateCcw, Trash2 } from 'lucide-react';
import { CurrencyCode, HolidayWalletState } from '../types';
import { exportExpensesCsv, exportGiftsCsv, formatCurrency } from '../utils/finance';
import { ConfirmDialog } from './QuickAddModal';

interface SettingsViewProps {
  state: HolidayWalletState;
  onUpdateCurrency: (currency: CurrencyCode) => void;
  onUpdateBudget: (budget: number) => void;
  onResetDemoData: () => void;
  onClearAllData: () => void;
}

const CURRENCIES: { code: CurrencyCode; label: string }[] = [
  { code: CurrencyCode.USD, label: 'USD — US Dollar ($)' },
  { code: CurrencyCode.CAD, label: 'CAD — Canadian Dollar ($)' },
  { code: CurrencyCode.GBP, label: 'GBP — British Pound (£)' },
  { code: CurrencyCode.EUR, label: 'EUR — Euro (€)' },
  { code: CurrencyCode.AUD, label: 'AUD — Australian Dollar ($)' },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  onUpdateCurrency,
  onUpdateBudget,
  onResetDemoData,
  onClearAllData,
}) => {
  const [budgetDraft, setBudgetDraft] = useState(String(state.totalBudget));
  const [savedMsg, setSavedMsg] = useState('');
  const [confirmAction, setConfirmAction] = useState<'demo' | 'clear' | null>(null);

  useEffect(() => {
    setBudgetDraft(String(state.totalBudget));
  }, [state.totalBudget]);

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(budgetDraft);
    if (Number.isFinite(val) && val >= 0) {
      onUpdateBudget(val);
      setSavedMsg('Holiday budget saved.');
      setTimeout(() => setSavedMsg(''), 2500);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2B241D]">
          Settings &amp; Data Management
        </h2>
        <p className="text-sm text-[#5C5044] mt-0.5">
          Manage currency, budget preferences, CSV exports, demo mode, and local device storage.
        </p>
      </div>

      {/* Preferences Card */}
      <div className="rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-[#2B241D] mb-2">
              Display Currency
            </label>
            <select
              value={state.currency}
              onChange={(e) => onUpdateCurrency(e.target.value as CurrencyCode)}
              className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-[#7A6C5E] mt-1.5">
              Default is USD. Changes formatting across all budgets, gifts, and CSV headers.
            </p>
          </div>

          <form onSubmit={handleSaveBudget}>
            <label className="block text-sm font-semibold text-[#2B241D] mb-2">
              Holiday Budget Adjustment ({state.currency})
            </label>
            <div className="flex items-center gap-2.5">
              <input
                type="number"
                min="0"
                step="10"
                value={budgetDraft}
                onChange={(e) => setBudgetDraft(e.target.value)}
                className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm font-mono-num text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
              />
              <button
                type="submit"
                className="gold-metallic-btn px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Update
              </button>
            </div>
            {savedMsg ? (
              <p className="text-xs text-[#2E5A78] mt-1.5 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {savedMsg}
              </p>
            ) : (
              <p className="text-xs text-[#7A6C5E] mt-1.5">
                Current total budget: {formatCurrency(state.totalBudget, state.currency)}
              </p>
            )}
          </form>
        </div>
      </div>

      {/* CSV Export */}
      <div className="rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-6">
        <h3 className="font-display text-xl font-bold text-[#2B241D]">Export Data to CSV</h3>
        <p className="text-sm text-[#5C5044] mt-1 mb-4">
          Download your holiday expenses or gift shopping list as standard CSV files for Excel,
          Numbers, or Google Sheets.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => exportExpensesCsv(state.expenses, state.currency)}
            className="gold-metallic-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export Expenses CSV ({state.expenses.length})
          </button>
          <button
            type="button"
            onClick={() =>
              exportGiftsCsv(state.gifts, state.recipientLimits, state.currency)
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#F5E9DC] border border-[#D6AD62]/70 text-[#2B241D] hover:bg-[#E9D6B9]/70 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#9A722A]" />
            Export Gift List CSV ({state.gifts.length})
          </button>
        </div>
      </div>

      {/* Demo Data & Local Storage Controls */}
      <div className="rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-6 space-y-5">
        <div className="flex items-start gap-3 rounded-xl bg-[#BFD3E2]/30 border border-[#BFD3E2] p-4">
          <HardDrive className="w-5 h-5 text-[#2E5A78] shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-[#244A64] leading-relaxed">
            <strong>Local Device Storage Only:</strong> Your HolidayWallet budget, gifts, expenses,
            and January Reset plan are saved in this browser using localStorage. Data stays on your
            device across page refreshes and does not automatically synchronize across other
            browsers or devices. No cloud backup exists.
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#E9D6B9]/70">
          <div>
            <h4 className="text-sm font-semibold text-[#2B241D]">
              Sample Demo Mode {state.isDemoMode ? '(Currently Active)' : '(Inactive)'}
            </h4>
            <p className="text-xs text-[#7A6C5E] mt-0.5">
              Restore the sample December dataset with pre-filled gifts, expenses, and recipients.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmAction('demo')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#D6AD62]/70 bg-[#FAF9F6] text-sm font-medium text-[#2B241D] hover:bg-[#F5E9DC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#9A722A]" />
            {state.isDemoMode ? 'Reset Demo Data' : 'Load Demo Data'}
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#E9D6B9]/70">
          <div>
            <h4 className="text-sm font-semibold text-[#8C2D38]">
              Clear All Locally Stored Data
            </h4>
            <p className="text-xs text-[#7A6C5E] mt-0.5">
              Permanently remove all gifts, expenses, and recovery entries from this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmAction('clear')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E8C2C4] bg-[#E8C2C4]/35 text-sm font-semibold text-[#7A232E] hover:bg-[#E8C2C4]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Clear All Data
          </button>
        </div>
      </div>

      {/* Confirmation Modals */}
      <ConfirmDialog
        open={confirmAction === 'demo'}
        title="Reset Sample Demo Data?"
        description="This will replace your current gifts, expenses, and budget allocations with the default HolidayWallet December sample dataset."
        confirmLabel="Reset Demo Data"
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          onResetDemoData();
          setConfirmAction(null);
        }}
      />

      <ConfirmDialog
        open={confirmAction === 'clear'}
        title="Clear All Stored Data?"
        description="This will permanently erase all your HolidayWallet gifts, expenses, category limits, and January Reset logs from this browser's localStorage. Export CSVs first if you want a copy."
        confirmLabel="Yes, Clear Everything"
        tone="danger"
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          onClearAllData();
          setConfirmAction(null);
        }}
      />
    </div>
  );
};

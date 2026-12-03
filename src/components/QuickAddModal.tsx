import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  ALL_CATEGORIES,
  ALL_GIFT_STATUSES,
  CurrencyCode,
  ExpenseCategory,
  ExpenseItem,
  GiftItem,
  GiftStatus,
} from '../types';
import { formatCurrency } from '../utils/finance';

export type QuickModalMode = 'expense' | 'gift' | 'budget' | null;

interface QuickAddModalProps {
  mode: QuickModalMode;
  currency: CurrencyCode;
  currentBudget: number;
  existingRecipients: string[];
  recipientLimits: Record<string, number>;
  onClose: () => void;
  onAddExpense: (expense: Omit<ExpenseItem, 'id'>) => void;
  onAddGift: (gift: Omit<GiftItem, 'id'>, recipientLimit?: number) => void;
  onUpdateBudget: (newBudget: number) => void;
}

export const QuickAddModal: React.FC<QuickAddModalProps> = ({
  mode,
  currency,
  currentBudget,
  existingRecipients,
  recipientLimits,
  onClose,
  onAddExpense,
  onAddGift,
  onUpdateBudget,
}) => {
  const todayStr = new Date().toISOString().slice(0, 10);

  // Expense form state
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expCategory, setExpCategory] = useState<ExpenseCategory>(ExpenseCategory.FoodAndGroceries);
  const [expDate, setExpDate] = useState(todayStr);
  const [expNotes, setExpNotes] = useState('');

  // Gift form state
  const [giftRecipient, setGiftRecipient] = useState('');
  const [giftDesc, setGiftDesc] = useState('');
  const [giftEstimated, setGiftEstimated] = useState('');
  const [giftActual, setGiftActual] = useState('');
  const [giftStatus, setGiftStatus] = useState<GiftStatus>(GiftStatus.Planned);
  const [giftRecipientLimit, setGiftRecipientLimit] = useState('');
  const [giftNotes, setGiftNotes] = useState('');

  // Budget form state
  const [budgetValue, setBudgetValue] = useState(String(currentBudget));
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    if (mode === 'budget') {
      setBudgetValue(String(currentBudget));
    } else if (mode === 'expense') {
      setExpDesc('');
      setExpAmount('');
      setExpCategory(ExpenseCategory.FoodAndGroceries);
      setExpDate(todayStr);
      setExpNotes('');
    } else if (mode === 'gift') {
      setGiftRecipient('');
      setGiftDesc('');
      setGiftEstimated('');
      setGiftActual('');
      setGiftStatus(GiftStatus.Planned);
      setGiftRecipientLimit('');
      setGiftNotes('');
    }
  }, [mode, currentBudget, todayStr]);

  useEffect(() => {
    const trimmed = giftRecipient.trim();
    if (trimmed && recipientLimits[trimmed] !== undefined) {
      setGiftRecipientLimit(String(recipientLimits[trimmed]));
    }
  }, [giftRecipient, recipientLimits]);

  if (!mode) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'expense') {
      if (!expDesc.trim()) {
        setError('Please enter an expense description.');
        return;
      }
      const amt = parseFloat(expAmount);
      if (!Number.isFinite(amt) || amt <= 0) {
        setError('Please enter a valid expense amount greater than 0.');
        return;
      }
      onAddExpense({
        description: expDesc.trim(),
        amount: amt,
        category: expCategory,
        date: expDate || todayStr,
        notes: expNotes.trim() || undefined,
      });
      onClose();
      return;
    }

    if (mode === 'gift') {
      if (!giftRecipient.trim()) {
        setError('Please enter a recipient name.');
        return;
      }
      if (!giftDesc.trim()) {
        setError('Please enter a gift description.');
        return;
      }
      const est = parseFloat(giftEstimated);
      if (!Number.isFinite(est) || est < 0) {
        setError('Please enter a valid estimated cost (0 or higher).');
        return;
      }
      let actual: number | null = null;
      if (giftActual.trim() !== '') {
        const parsedAct = parseFloat(giftActual);
        if (!Number.isFinite(parsedAct) || parsedAct < 0) {
          setError('Actual cost must be 0 or higher.');
          return;
        }
        actual = parsedAct;
      }
      let limitNum: number | undefined;
      if (giftRecipientLimit.trim() !== '') {
        const parsedLimit = parseFloat(giftRecipientLimit);
        if (!Number.isFinite(parsedLimit) || parsedLimit < 0) {
          setError('Recipient spending limit must be 0 or higher.');
          return;
        }
        limitNum = parsedLimit;
      }
      onAddGift(
        {
          recipient: giftRecipient.trim(),
          description: giftDesc.trim(),
          estimatedCost: est,
          actualCost: actual,
          status: giftStatus,
          notes: giftNotes.trim() || undefined,
        },
        limitNum
      );
      onClose();
      return;
    }

    if (mode === 'budget') {
      const nextBudget = parseFloat(budgetValue);
      if (!Number.isFinite(nextBudget) || nextBudget <= 0) {
        setError('Please enter a valid holiday budget greater than 0.');
        return;
      }
      onUpdateBudget(nextBudget);
      onClose();
    }
  };

  const title =
    mode === 'expense'
      ? 'Quick Add Expense'
      : mode === 'gift'
        ? 'Quick Add Gift'
        : 'Update Holiday Budget';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241D]/35 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-6 shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E9D6B9]/70">
          <h2 id="quick-modal-title" className="font-display text-2xl font-bold text-[#2B241D]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#7A6C5E] hover:bg-[#F5E9DC] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="rounded-xl bg-[#E8C2C4]/45 border border-[#E8C2C4] px-4 py-2.5 text-sm text-[#7A232E]">
              {error}
            </div>
          )}

          {mode === 'expense' && (
            <>
              <div>
                <label className="block text-sm font-medium text-[#2B241D] mb-1.5">
                  Description
                </label>
                <input
                  type="text"
                  value={expDesc}
                  onChange={(e) => setExpDesc(e.target.value)}
                  placeholder="e.g., Holiday dinner groceries"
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
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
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
                    value={expDate}
                    onChange={(e) => setExpDate(e.target.value)}
                    className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm font-mono-num text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#2B241D] mb-1.5">
                  Category
                </label>
                <select
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value as ExpenseCategory)}
                  className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                >
                  {ALL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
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
                  value={expNotes}
                  onChange={(e) => setExpNotes(e.target.value)}
                  placeholder="Optional receipt or store note"
                  className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                />
              </div>
            </>
          )}

          {mode === 'gift' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#2B241D] mb-1.5">
                    Recipient
                  </label>
                  <input
                    type="text"
                    list="quick-recipient-suggestions"
                    value={giftRecipient}
                    onChange={(e) => setGiftRecipient(e.target.value)}
                    placeholder="e.g., Clara Vance"
                    className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                    autoFocus
                  />
                  <datalist id="quick-recipient-suggestions">
                    {existingRecipients.map((r) => (
                      <option key={r} value={r} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#2B241D] mb-1.5">
                    Recipient Spending Limit ({currency})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={giftRecipientLimit}
                    onChange={(e) => setGiftRecipientLimit(e.target.value)}
                    placeholder="Optional limit"
                    className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm font-mono-num text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#2B241D] mb-1.5">
                  Gift Description
                </label>
                <input
                  type="text"
                  value={giftDesc}
                  onChange={(e) => setGiftDesc(e.target.value)}
                  placeholder="e.g., Cashmere scarf"
                  className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#2B241D] mb-1.5">
                    Estimated ({currency})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={giftEstimated}
                    onChange={(e) => setGiftEstimated(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm font-mono-num text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#2B241D] mb-1.5">
                    Actual ({currency})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={giftActual}
                    onChange={(e) => setGiftActual(e.target.value)}
                    placeholder="If purchased"
                    className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm font-mono-num text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#2B241D] mb-1.5">
                    Status
                  </label>
                  <select
                    value={giftStatus}
                    onChange={(e) => setGiftStatus(e.target.value as GiftStatus)}
                    className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                  >
                    {ALL_GIFT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#2B241D] mb-1.5">
                  Notes (optional)
                </label>
                <input
                  type="text"
                  value={giftNotes}
                  onChange={(e) => setGiftNotes(e.target.value)}
                  placeholder="Store link, size, or wrapping note"
                  className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                />
              </div>
            </>
          )}

          {mode === 'budget' && (
            <div>
              <label className="block text-sm font-medium text-[#2B241D] mb-1.5">
                Total Holiday Budget ({currency})
              </label>
              <input
                type="number"
                step="1"
                min="1"
                value={budgetValue}
                onChange={(e) => setBudgetValue(e.target.value)}
                className="w-full rounded-xl bg-white border border-[#E9D6B9] px-4 py-3 text-lg font-mono-num text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                autoFocus
              />
              <p className="text-xs text-[#7A6C5E] mt-2">
                Current budget is {formatCurrency(currentBudget, currency)}. Updating this adjusts
                your remaining balance and warning thresholds immediately.
              </p>
            </div>
          )}

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#E9D6B9]/70">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#E9D6B9] bg-[#FAF9F6] text-sm font-medium text-[#5C5044] hover:bg-[#F5E9DC] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="gold-metallic-btn px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
            >
              {mode === 'expense'
                ? 'Save Expense'
                : mode === 'gift'
                  ? 'Save Gift'
                  : 'Update Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  tone?: 'danger' | 'neutral';
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel,
  tone = 'neutral',
  onCancel,
  onConfirm,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241D]/35 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-6 shadow-xl">
        <h3 id="confirm-dialog-title" className="font-display text-2xl font-bold text-[#2B241D]">
          {title}
        </h3>
        <p className="mt-2 text-sm text-[#5C5044] leading-relaxed">{description}</p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-[#E9D6B9] bg-[#FAF9F6] text-sm font-medium text-[#5C5044] hover:bg-[#F5E9DC] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={
              tone === 'danger'
                ? 'px-4 py-2 rounded-xl bg-[#A63A46] text-white text-sm font-semibold hover:bg-[#8E2F3A] transition-colors cursor-pointer'
                : 'gold-metallic-btn px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer'
            }
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

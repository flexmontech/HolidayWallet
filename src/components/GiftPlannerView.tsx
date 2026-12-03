import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckSquare,
  Edit2,
  Gift,
  Plus,
  Search,
  Square,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  ALL_GIFT_STATUSES,
  CurrencyCode,
  GiftItem,
  GiftStatus,
  HolidayWalletState,
} from '../types';
import { formatCurrency, getGiftEffectiveActual, isGiftPurchased } from '../utils/finance';

interface GiftPlannerViewProps {
  state: HolidayWalletState;
  onAddGift: (gift: Omit<GiftItem, 'id'>, recipientLimit?: number) => void;
  onUpdateGift: (gift: GiftItem, recipientLimit?: number) => void;
  onDeleteGift: (id: string) => void;
  onSetRecipientLimit: (recipient: string, limit: number | null) => void;
}

export const GiftPlannerView: React.FC<GiftPlannerViewProps> = ({
  state,
  onAddGift,
  onUpdateGift,
  onDeleteGift,
  onSetRecipientLimit,
}) => {
  const { currency, gifts, recipientLimits } = state;

  const [activeTab, setActiveTab] = useState<'planner' | 'checklist'>('planner');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | GiftStatus>('ALL');
  const [recipientFilter, setRecipientFilter] = useState<string>('ALL');

  // Inline Add / Edit Modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingGift, setEditingGift] = useState<GiftItem | null>(null);
  const [recipient, setRecipient] = useState('');
  const [description, setDescription] = useState('');
  const [estimatedCost, setEstimatedCost] = useState('');
  const [actualCost, setActualCost] = useState('');
  const [status, setStatus] = useState<GiftStatus>(GiftStatus.Planned);
  const [limitInput, setLimitInput] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  // Recipient limit editor modal
  const [recipientModalOpen, setRecipientModalOpen] = useState(false);
  const [newRecipientName, setNewRecipientName] = useState('');
  const [newRecipientLimit, setNewRecipientLimit] = useState('');
  const [recipientError, setRecipientError] = useState('');

  const allRecipients = useMemo(() => {
    const names = new Set<string>([
      ...Object.keys(recipientLimits),
      ...gifts.map((g) => g.recipient),
    ]);
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [gifts, recipientLimits]);

  const giftTotals = useMemo(() => {
    let totalEstimated = 0;
    let totalActualPurchased = 0;
    let totalEstimatedForPurchased = 0;
    let plannedRemaining = 0;
    let purchasedCount = 0;

    for (const g of gifts) {
      totalEstimated += g.estimatedCost;
      if (isGiftPurchased(g)) {
        purchasedCount += 1;
        totalActualPurchased += getGiftEffectiveActual(g);
        totalEstimatedForPurchased += g.estimatedCost;
      } else {
        plannedRemaining += g.estimatedCost;
      }
    }

    const variance = totalActualPurchased - totalEstimatedForPurchased;
    return {
      totalEstimated,
      totalActualPurchased,
      plannedRemaining,
      variance,
      purchasedCount,
    };
  }, [gifts]);

  const recipientSummaries = useMemo(() => {
    return allRecipients.map((name) => {
      const personGifts = gifts.filter((g) => g.recipient === name);
      const spent = personGifts
        .filter((g) => isGiftPurchased(g))
        .reduce((sum, g) => sum + getGiftEffectiveActual(g), 0);
      const planned = personGifts
        .filter((g) => !isGiftPurchased(g))
        .reduce((sum, g) => sum + g.estimatedCost, 0);
      const totalCommitted = spent + planned;
      const limit = recipientLimits[name];
      const isOverLimit = limit !== undefined && totalCommitted > limit;

      return {
        name,
        count: personGifts.length,
        spent,
        planned,
        totalCommitted,
        limit,
        isOverLimit,
      };
    });
  }, [allRecipients, gifts, recipientLimits]);

  const filteredGifts = useMemo(() => {
    return gifts.filter((g) => {
      if (statusFilter !== 'ALL' && g.status !== statusFilter) return false;
      if (recipientFilter !== 'ALL' && g.recipient !== recipientFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          g.recipient.toLowerCase().includes(q) ||
          g.description.toLowerCase().includes(q) ||
          (g.notes ?? '').toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [gifts, statusFilter, recipientFilter, searchQuery]);

  const checklistGifts = useMemo(() => {
    return gifts.filter((g) => !isGiftPurchased(g));
  }, [gifts]);

  const openAddGiftModal = (presetRecipient = '') => {
    setEditingGift(null);
    setRecipient(presetRecipient);
    setDescription('');
    setEstimatedCost('');
    setActualCost('');
    setStatus(GiftStatus.Planned);
    setLimitInput(
      presetRecipient && recipientLimits[presetRecipient] !== undefined
        ? String(recipientLimits[presetRecipient])
        : ''
    );
    setNotes('');
    setFormError('');
    setFormOpen(true);
  };

  const openEditGiftModal = (gift: GiftItem) => {
    setEditingGift(gift);
    setRecipient(gift.recipient);
    setDescription(gift.description);
    setEstimatedCost(String(gift.estimatedCost));
    setActualCost(gift.actualCost !== null ? String(gift.actualCost) : '');
    setStatus(gift.status);
    setLimitInput(
      recipientLimits[gift.recipient] !== undefined
        ? String(recipientLimits[gift.recipient])
        : ''
    );
    setNotes(gift.notes ?? '');
    setFormError('');
    setFormOpen(true);
  };

  const handleSaveGift = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!recipient.trim()) {
      setFormError('Please enter a recipient name.');
      return;
    }
    if (!description.trim()) {
      setFormError('Please enter a gift description.');
      return;
    }
    const est = parseFloat(estimatedCost);
    if (!Number.isFinite(est) || est < 0) {
      setFormError('Please enter a valid estimated cost.');
      return;
    }

    let act: number | null = null;
    if (actualCost.trim() !== '') {
      const parsedAct = parseFloat(actualCost);
      if (!Number.isFinite(parsedAct) || parsedAct < 0) {
        setFormError('Actual cost must be 0 or higher.');
        return;
      }
      act = parsedAct;
    }

    let limitVal: number | undefined;
    if (limitInput.trim() !== '') {
      const parsedLimit = parseFloat(limitInput);
      if (!Number.isFinite(parsedLimit) || parsedLimit < 0) {
        setFormError('Recipient spending limit must be 0 or higher.');
        return;
      }
      limitVal = parsedLimit;
    }

    if (editingGift) {
      onUpdateGift(
        {
          ...editingGift,
          recipient: recipient.trim(),
          description: description.trim(),
          estimatedCost: est,
          actualCost: act,
          status,
          notes: notes.trim() || undefined,
        },
        limitVal
      );
    } else {
      onAddGift(
        {
          recipient: recipient.trim(),
          description: description.trim(),
          estimatedCost: est,
          actualCost: act,
          status,
          notes: notes.trim() || undefined,
        },
        limitVal
      );
    }
    setFormOpen(false);
  };

  const handleStatusChange = (gift: GiftItem, nextStatus: GiftStatus) => {
    const becomingPurchased =
      isGiftPurchased({ ...gift, status: nextStatus }) && gift.actualCost === null;
    onUpdateGift({
      ...gift,
      status: nextStatus,
      actualCost: becomingPurchased ? gift.estimatedCost : gift.actualCost,
    });
  };

  const handleTogglePurchased = (gift: GiftItem) => {
    if (isGiftPurchased(gift)) {
      onUpdateGift({
        ...gift,
        status: GiftStatus.Planned,
      });
    } else {
      onUpdateGift({
        ...gift,
        status: GiftStatus.Purchased,
        actualCost: gift.actualCost !== null ? gift.actualCost : gift.estimatedCost,
      });
    }
  };

  const handleSaveRecipientLimit = (e: React.FormEvent) => {
    e.preventDefault();
    setRecipientError('');
    if (!newRecipientName.trim()) {
      setRecipientError('Please enter a recipient name.');
      return;
    }
    if (newRecipientLimit.trim() === '') {
      onSetRecipientLimit(newRecipientName.trim(), null);
      setRecipientModalOpen(false);
      return;
    }
    const parsed = parseFloat(newRecipientLimit);
    if (!Number.isFinite(parsed) || parsed < 0) {
      setRecipientError('Please enter a valid spending limit (0 or higher).');
      return;
    }
    onSetRecipientLimit(newRecipientName.trim(), parsed);
    setRecipientModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2B241D]">
            Gift Planner &amp; Checklist
          </h2>
          <p className="text-sm text-[#5C5044] mt-0.5">
            Purchased, Wrapped, and Delivered gifts update your Gifts budget automatically.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setNewRecipientName('');
              setNewRecipientLimit('');
              setRecipientError('');
              setRecipientModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium bg-[#FAF9F6] border border-[#E9D6B9] text-[#2B241D] hover:bg-[#F5E9DC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-[#9A722A]" />
            Set Recipient Limit
          </button>
          <button
            type="button"
            onClick={() => openAddGiftModal()}
            className="gold-metallic-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Gift
          </button>
        </div>
      </div>

      {/* Gift Totals Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-4">
          <div className="text-xs text-[#7A6C5E]">Total Estimated (All Gifts)</div>
          <div className="font-mono-num text-xl sm:text-2xl font-semibold text-[#2B241D] mt-1">
            {formatCurrency(giftTotals.totalEstimated, currency)}
          </div>
          <div className="text-xs text-[#7A6C5E] mt-1">{gifts.length} total gifts</div>
        </div>

        <div className="rounded-2xl bg-[#F5E9DC]/70 border border-[#D6AD62]/70 p-4">
          <div className="text-xs text-[#5C5044]">Actual Spent (Purchased)</div>
          <div className="font-mono-num text-xl sm:text-2xl font-semibold text-[#2B241D] mt-1">
            {formatCurrency(giftTotals.totalActualPurchased, currency)}
          </div>
          <div className="text-xs text-[#5C5044] mt-1">
            {giftTotals.purchasedCount} of {gifts.length} gifts purchased
          </div>
        </div>

        <div className="rounded-2xl bg-[#BFD3E2]/30 border border-[#BFD3E2] p-4">
          <div className="text-xs text-[#2E5A78]">Remaining Planned Gifts</div>
          <div className="font-mono-num text-xl sm:text-2xl font-semibold text-[#2B241D] mt-1">
            {formatCurrency(giftTotals.plannedRemaining, currency)}
          </div>
          <div className="text-xs text-[#2E5A78] mt-1">
            {checklistGifts.length} items left on checklist
          </div>
        </div>

        <div className="rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-4">
          <div className="text-xs text-[#7A6C5E]">Estimated vs Actual Variance</div>
          <div
            className={`font-mono-num text-xl sm:text-2xl font-semibold mt-1 ${
              giftTotals.variance > 0 ? 'text-[#8C2D38]' : 'text-[#2E5A78]'
            }`}
          >
            {giftTotals.variance > 0 ? '+' : ''}
            {formatCurrency(giftTotals.variance, currency)}
          </div>
          <div className="text-xs text-[#7A6C5E] mt-1">
            {giftTotals.variance <= 0 ? 'Under or on estimate' : 'Above estimate on purchased'}
          </div>
        </div>
      </div>

      {/* Recipient Spending Limits Overview */}
      {recipientSummaries.length > 0 && (
        <div className="rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-5">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h3 className="font-display text-xl font-bold text-[#2B241D]">
              Recipients &amp; Spending Limits
            </h3>
            <span className="text-xs text-[#7A6C5E]">
              Click a recipient to filter or add a gift
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {recipientSummaries.map((person) => {
              const pct =
                person.limit && person.limit > 0
                  ? Math.min(100, (person.totalCommitted / person.limit) * 100)
                  : 0;

              return (
                <div
                  key={person.name}
                  className={`rounded-xl border p-3.5 transition-colors ${
                    person.isOverLimit
                      ? 'bg-[#E8C2C4]/30 border-[#E8C2C4]'
                      : 'bg-[#F5E9DC]/40 border-[#E9D6B9]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setRecipientFilter(
                          recipientFilter === person.name ? 'ALL' : person.name
                        )
                      }
                      className="text-sm font-semibold text-[#2B241D] hover:underline text-left truncate cursor-pointer"
                    >
                      {person.name}
                    </button>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setNewRecipientName(person.name);
                          setNewRecipientLimit(
                            person.limit !== undefined ? String(person.limit) : ''
                          );
                          setRecipientError('');
                          setRecipientModalOpen(true);
                        }}
                        aria-label={`Edit limit for ${person.name}`}
                        className="p-1 rounded-md text-[#7A6C5E] hover:bg-[#E9D6B9]/50 cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openAddGiftModal(person.name)}
                        aria-label={`Add gift for ${person.name}`}
                        className="p-1 rounded-md text-[#9A722A] hover:bg-[#E9D6B9]/50 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-2 flex items-baseline justify-between text-xs font-mono-num">
                    <span className="text-[#5C5044]">
                      Committed: <strong className="text-[#2B241D]">{formatCurrency(person.totalCommitted, currency)}</strong>
                    </span>
                    <span className="text-[#7A6C5E]">
                      {person.limit !== undefined
                        ? `Limit: ${formatCurrency(person.limit, currency)}`
                        : 'No limit set'}
                    </span>
                  </div>

                  {person.limit !== undefined && (
                    <div className="mt-2 h-2 rounded-full bg-[#FAF9F6] overflow-hidden border border-[#E9D6B9]/70">
                      <div
                        className={`h-full rounded-full ${
                          person.isOverLimit ? 'bg-[#C85A66]' : 'gold-metallic-surface'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  )}

                  {person.isOverLimit && (
                    <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#7A232E]">
                      <AlertTriangle className="w-3 h-3" />
                      Over recipient limit by{' '}
                      {formatCurrency(person.totalCommitted - (person.limit ?? 0), currency)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Segmented View Tabs + Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F5E9DC] border border-[#E9D6B9] self-start">
          <button
            type="button"
            onClick={() => setActiveTab('planner')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'planner'
                ? 'bg-[#FAF9F6] text-[#2B241D] shadow-sm'
                : 'text-[#5C5044] hover:text-[#2B241D]'
            }`}
          >
            All Gifts ({gifts.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('checklist')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'checklist'
                ? 'bg-[#FAF9F6] text-[#2B241D] shadow-sm'
                : 'text-[#5C5044] hover:text-[#2B241D]'
            }`}
          >
            Shopping Checklist ({checklistGifts.length} to buy)
          </button>
        </div>

        {activeTab === 'planner' && (
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#7A6C5E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search gifts or people..."
                className="pl-9 pr-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#E9D6B9] text-xs sm:text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | GiftStatus)}
              className="px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#E9D6B9] text-xs sm:text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
            >
              <option value="ALL">All Statuses</option>
              {ALL_GIFT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={recipientFilter}
              onChange={(e) => setRecipientFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#E9D6B9] text-xs sm:text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
            >
              <option value="ALL">All Recipients</option>
              {allRecipients.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Main Content Tab */}
      {activeTab === 'planner' ? (
        <div className="rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] overflow-hidden">
          {filteredGifts.length === 0 ? (
            <div className="p-10 text-center">
              <Gift className="w-8 h-8 text-[#D6AD62] mx-auto mb-3" />
              <h3 className="font-display text-xl font-bold text-[#2B241D]">
                {gifts.length === 0 ? 'Your gift list is empty' : 'No matching gifts'}
              </h3>
              <p className="text-sm text-[#5C5044] mt-1 mb-4">
                {gifts.length === 0
                  ? 'Add a recipient and your first gift idea to start tracking estimated vs actual spending.'
                  : 'Try clearing your search or status filter.'}
              </p>
              {gifts.length === 0 && (
                <button
                  type="button"
                  onClick={() => openAddGiftModal()}
                  className="gold-metallic-btn px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
                >
                  Add First Gift
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E9D6B9] bg-[#F5E9DC]/55 text-xs font-semibold text-[#5C5044]">
                    <th className="py-3 px-4">Purchased</th>
                    <th className="py-3 px-4">Recipient</th>
                    <th className="py-3 px-4">Gift</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Estimated</th>
                    <th className="py-3 px-4 text-right">Actual</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9D6B9]/60 text-sm">
                  {filteredGifts.map((gift) => {
                    const purchased = isGiftPurchased(gift);
                    return (
                      <tr key={gift.id} className="hover:bg-[#F5E9DC]/30 transition-colors">
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => handleTogglePurchased(gift)}
                            aria-label={
                              purchased
                                ? `Mark ${gift.description} as not purchased`
                                : `Mark ${gift.description} as purchased`
                            }
                            className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                              purchased
                                ? 'gold-metallic-surface border-[#9A722A] text-[#2B241D]'
                                : 'bg-white border-[#D6AD62]/70 text-transparent hover:border-[#9A722A]'
                            }`}
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        </td>
                        <td className="py-3 px-4 font-medium text-[#2B241D] whitespace-nowrap">
                          {gift.recipient}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#2B241D]">{gift.description}</div>
                          {gift.notes && (
                            <div className="text-xs text-[#7A6C5E] mt-0.5">{gift.notes}</div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={gift.status}
                            onChange={(e) =>
                              handleStatusChange(gift, e.target.value as GiftStatus)
                            }
                            aria-label={`Status for ${gift.description}`}
                            className="rounded-lg bg-white border border-[#E9D6B9] px-2.5 py-1.5 text-xs font-medium text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                          >
                            {ALL_GIFT_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right font-mono-num text-[#5C5044]">
                          {formatCurrency(gift.estimatedCost, currency)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono-num font-semibold text-[#2B241D]">
                          {gift.actualCost !== null
                            ? formatCurrency(gift.actualCost, currency)
                            : '—'}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditGiftModal(gift)}
                              aria-label={`Edit ${gift.description}`}
                              className="p-1.5 rounded-lg text-[#5C5044] hover:bg-[#E9D6B9]/50 cursor-pointer"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteGift(gift.id)}
                              aria-label={`Delete ${gift.description}`}
                              className="p-1.5 rounded-lg text-[#8C2D38] hover:bg-[#E8C2C4]/45 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* Shopping Checklist View */
        <div className="rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-xl font-bold text-[#2B241D]">
                Shopping Checklist
              </h3>
              <p className="text-xs text-[#7A6C5E]">
                Check off unpurchased Idea and Planned gifts as you shop.
              </p>
            </div>
            <span className="font-mono-num text-sm font-semibold text-[#2B241D]">
              Remaining est. {formatCurrency(giftTotals.plannedRemaining, currency)}
            </span>
          </div>

          {checklistGifts.length === 0 ? (
            <div className="py-10 text-center">
              <CheckSquare className="w-8 h-8 text-[#9A722A] mx-auto mb-2" />
              <p className="text-sm text-[#5C5044]">
                All gifts on your list have been purchased, wrapped, or delivered.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E9D6B9]/70">
              {checklistGifts.map((gift) => (
                <div
                  key={gift.id}
                  className="py-3.5 flex items-center justify-between gap-4 hover:bg-[#F5E9DC]/25 px-2 rounded-lg"
                >
                  <button
                    type="button"
                    onClick={() => handleTogglePurchased(gift)}
                    className="flex items-start gap-3 text-left cursor-pointer group min-w-0"
                  >
                    <Square className="w-5 h-5 text-[#9A722A] shrink-0 mt-0.5 group-hover:scale-105 transition-transform" />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#2B241D]">
                        {gift.description}
                      </div>
                      <div className="text-xs text-[#7A6C5E] mt-0.5">
                        For {gift.recipient} <span aria-hidden="true">·</span> {gift.status}
                        {gift.notes ? ` · ${gift.notes}` : ''}
                      </div>
                    </div>
                  </button>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono-num text-sm font-semibold text-[#2B241D]">
                      {formatCurrency(gift.estimatedCost, currency)}
                    </span>
                    <button
                      type="button"
                      onClick={() => openEditGiftModal(gift)}
                      className="text-xs font-medium text-[#9A722A] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Gift Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241D]/35 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-6 shadow-xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#E9D6B9]/70">
              <h3 className="font-display text-2xl font-bold text-[#2B241D]">
                {editingGift ? 'Edit Gift' : 'Add New Gift'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-1.5 rounded-lg text-[#7A6C5E] hover:bg-[#F5E9DC] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveGift} className="mt-5 space-y-4">
              {formError && (
                <div className="rounded-xl bg-[#E8C2C4]/45 border border-[#E8C2C4] px-4 py-2.5 text-sm text-[#7A232E]">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#2B241D] mb-1.5">
                    Recipient
                  </label>
                  <input
                    type="text"
                    list="gift-planner-recipients"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    placeholder="e.g., Clara Vance"
                    className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                  />
                  <datalist id="gift-planner-recipients">
                    {allRecipients.map((r) => (
                      <option key={r} value={r} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#2B241D] mb-1.5">
                    Recipient Limit ({currency})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={limitInput}
                    onChange={(e) => setLimitInput(e.target.value)}
                    placeholder="Optional cap"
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
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., Wool scarf"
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
                    value={estimatedCost}
                    onChange={(e) => setEstimatedCost(e.target.value)}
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
                    value={actualCost}
                    onChange={(e) => setActualCost(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm font-mono-num text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#2B241D] mb-1.5">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as GiftStatus)}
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
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Shipping deadline, size, or gift wrap notes"
                  className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#E9D6B9]/70">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E9D6B9] text-sm font-medium text-[#5C5044] hover:bg-[#F5E9DC] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="gold-metallic-btn px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer"
                >
                  {editingGift ? 'Save Changes' : 'Add Gift'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Recipient Spending Limit Modal */}
      {recipientModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241D]/35 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E9D6B9]/70">
              <h3 className="font-display text-2xl font-bold text-[#2B241D]">
                Recipient Spending Limit
              </h3>
              <button
                type="button"
                onClick={() => setRecipientModalOpen(false)}
                className="p-1.5 rounded-lg text-[#7A6C5E] hover:bg-[#F5E9DC] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveRecipientLimit} className="mt-4 space-y-4">
              {recipientError && (
                <div className="rounded-xl bg-[#E8C2C4]/45 border border-[#E8C2C4] px-3.5 py-2 text-sm text-[#7A232E]">
                  {recipientError}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-[#2B241D] mb-1.5">
                  Recipient Name
                </label>
                <input
                  type="text"
                  list="gift-planner-recipients"
                  value={newRecipientName}
                  onChange={(e) => setNewRecipientName(e.target.value)}
                  placeholder="e.g., Clara Vance"
                  className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#2B241D] mb-1.5">
                  Spending Limit ({currency}) — leave blank to remove cap
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={newRecipientLimit}
                  onChange={(e) => setNewRecipientLimit(e.target.value)}
                  placeholder="200.00"
                  className="w-full rounded-xl bg-white border border-[#E9D6B9] px-3.5 py-2.5 text-sm font-mono-num text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                />
              </div>
              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setRecipientModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E9D6B9] text-sm font-medium text-[#5C5044] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="gold-metallic-btn px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer"
                >
                  Save Limit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

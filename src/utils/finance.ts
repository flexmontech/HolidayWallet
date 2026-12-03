import {
  ALL_CATEGORIES,
  BudgetHealthStatus,
  CategorySummary,
  CurrencyCode,
  ExpenseCategory,
  ExpenseItem,
  FinancialSummary,
  GiftItem,
  HolidayWalletState,
  PURCHASED_GIFT_STATUSES,
} from '../types';

export function formatCurrency(amount: number, currency: CurrencyCode = CurrencyCode.USD): string {
  const safeValue = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeValue);
  } catch {
    return `$${safeValue.toFixed(2)}`;
  }
}

export function getDaysUntilChristmas(referenceDate: Date = new Date()): {
  days: number;
  isChristmasDay: boolean;
} {
  const localToday = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  let targetYear = localToday.getFullYear();
  let christmas = new Date(targetYear, 11, 25); // Month 11 = December

  if (
    localToday.getMonth() === 11 &&
    localToday.getDate() === 25
  ) {
    return { days: 0, isChristmasDay: true };
  }

  if (localToday > christmas) {
    targetYear += 1;
    christmas = new Date(targetYear, 11, 25);
  }

  const msPerDay = 1000 * 60 * 60 * 24;
  const diffDays = Math.round((christmas.getTime() - localToday.getTime()) / msPerDay);
  return { days: Math.max(0, diffDays), isChristmasDay: false };
}

export function isGiftPurchased(gift: GiftItem): boolean {
  return PURCHASED_GIFT_STATUSES.includes(gift.status);
}

export function getGiftEffectiveActual(gift: GiftItem): number {
  if (gift.actualCost !== null && Number.isFinite(gift.actualCost)) {
    return Math.max(0, gift.actualCost);
  }
  return Math.max(0, gift.estimatedCost);
}

export function getBudgetHealthStatus(percentUsed: number): BudgetHealthStatus {
  if (percentUsed >= 100) return 'over';
  if (percentUsed >= 90) return 'near';
  if (percentUsed >= 75) return 'approaching';
  return 'within';
}

export function computeFinancialSummary(state: HolidayWalletState): FinancialSummary {
  const totalBudget = Math.max(0, state.totalBudget);
  const totalAllocated = ALL_CATEGORIES.reduce(
    (sum, cat) => sum + Math.max(0, state.categoryAllocations[cat] ?? 0),
    0
  );
  const unallocatedBudget = totalBudget - totalAllocated;

  const expensesTotal = state.expenses.reduce(
    (sum, exp) => sum + Math.max(0, exp.amount),
    0
  );

  let purchasedGiftsTotal = 0;
  let plannedSpending = 0;

  for (const gift of state.gifts) {
    if (isGiftPurchased(gift)) {
      purchasedGiftsTotal += getGiftEffectiveActual(gift);
    } else {
      plannedSpending += Math.max(0, gift.estimatedCost);
    }
  }

  const totalSpent = expensesTotal + purchasedGiftsTotal;
  const totalCommitted = totalSpent + plannedSpending;
  const remainingBalance = totalBudget - totalSpent;
  const projectedBalance = totalBudget - totalCommitted;

  const percentUsed =
    totalBudget > 0 ? (totalSpent / totalBudget) * 100 : totalSpent > 0 ? 100 : 0;
  const projectedPercentUsed =
    totalBudget > 0 ? (totalCommitted / totalBudget) * 100 : totalCommitted > 0 ? 100 : 0;

  const healthStatus = getBudgetHealthStatus(percentUsed);
  const { days, isChristmasDay } = getDaysUntilChristmas();

  const byCategory: CategorySummary[] = ALL_CATEGORIES.map((category) => {
    const allocated = Math.max(0, state.categoryAllocations[category] ?? 0);
    const catExpenses = state.expenses
      .filter((e) => e.category === category)
      .reduce((sum, e) => sum + Math.max(0, e.amount), 0);

    const spent =
      category === ExpenseCategory.Gifts ? catExpenses + purchasedGiftsTotal : catExpenses;
    const planned = category === ExpenseCategory.Gifts ? plannedSpending : 0;
    const remaining = allocated - spent;
    const catPercent = allocated > 0 ? (spent / allocated) * 100 : spent > 0 ? 100 : 0;

    return {
      category,
      allocated,
      spent,
      planned,
      remaining,
      percentUsed: catPercent,
      isOver: spent > allocated,
    };
  });

  return {
    totalBudget,
    totalAllocated,
    unallocatedBudget,
    expensesTotal,
    purchasedGiftsTotal,
    totalSpent,
    plannedSpending,
    totalCommitted,
    remainingBalance,
    projectedBalance,
    percentUsed,
    projectedPercentUsed,
    healthStatus,
    daysUntilChristmas: days,
    isChristmasDay,
    byCategory,
  };
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function triggerCsvDownload(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportExpensesCsv(expenses: ExpenseItem[], currency: CurrencyCode): void {
  const headers = ['Date', 'Description', 'Category', `Amount (${currency})`, 'Notes'];
  const rows = expenses.map((e) => [
    escapeCsvCell(e.date),
    escapeCsvCell(e.description),
    escapeCsvCell(e.category),
    escapeCsvCell(e.amount.toFixed(2)),
    escapeCsvCell(e.notes ?? ''),
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  triggerCsvDownload('holidaywallet-expenses.csv', csv);
}

export function exportGiftsCsv(
  gifts: GiftItem[],
  recipientLimits: Record<string, number>,
  currency: CurrencyCode
): void {
  const headers = [
    'Recipient',
    `Recipient Limit (${currency})`,
    'Gift Description',
    'Status',
    `Estimated Cost (${currency})`,
    `Actual Cost (${currency})`,
    'Notes',
  ];
  const rows = gifts.map((g) => [
    escapeCsvCell(g.recipient),
    escapeCsvCell(
      recipientLimits[g.recipient] !== undefined
        ? recipientLimits[g.recipient].toFixed(2)
        : ''
    ),
    escapeCsvCell(g.description),
    escapeCsvCell(g.status),
    escapeCsvCell(g.estimatedCost.toFixed(2)),
    escapeCsvCell(g.actualCost !== null ? g.actualCost.toFixed(2) : ''),
    escapeCsvCell(g.notes ?? ''),
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  triggerCsvDownload('holidaywallet-gifts.csv', csv);
}

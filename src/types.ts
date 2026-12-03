export enum ExpenseCategory {
  Gifts = 'Gifts',
  FoodAndGroceries = 'Food and groceries',
  Travel = 'Travel',
  Decorations = 'Decorations',
  Entertainment = 'Entertainment',
  Clothing = 'Clothing',
  Family = 'Family',
  Other = 'Other',
}

export const ALL_CATEGORIES: ExpenseCategory[] = [
  ExpenseCategory.Gifts,
  ExpenseCategory.FoodAndGroceries,
  ExpenseCategory.Travel,
  ExpenseCategory.Decorations,
  ExpenseCategory.Entertainment,
  ExpenseCategory.Clothing,
  ExpenseCategory.Family,
  ExpenseCategory.Other,
];

export enum GiftStatus {
  Idea = 'Idea',
  Planned = 'Planned',
  Purchased = 'Purchased',
  Wrapped = 'Wrapped',
  Delivered = 'Delivered',
}

export const ALL_GIFT_STATUSES: GiftStatus[] = [
  GiftStatus.Idea,
  GiftStatus.Planned,
  GiftStatus.Purchased,
  GiftStatus.Wrapped,
  GiftStatus.Delivered,
];

export const PURCHASED_GIFT_STATUSES: GiftStatus[] = [
  GiftStatus.Purchased,
  GiftStatus.Wrapped,
  GiftStatus.Delivered,
];

export enum CurrencyCode {
  USD = 'USD',
  CAD = 'CAD',
  GBP = 'GBP',
  EUR = 'EUR',
  AUD = 'AUD',
}

export enum AppView {
  Dashboard = 'dashboard',
  BudgetPlanner = 'budget',
  GiftPlanner = 'gifts',
  ExpenseTracker = 'expenses',
  JanuaryReset = 'january',
  Settings = 'settings',
}

export interface GiftItem {
  id: string;
  recipient: string;
  description: string;
  estimatedCost: number;
  actualCost: number | null;
  status: GiftStatus;
  notes?: string;
}

export interface ExpenseItem {
  id: string;
  description: string;
  amount: number;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
  notes?: string;
}

export interface JanuaryRecoveryEntry {
  id: string;
  label: string;
  amount: number;
  date: string;
}

export interface JanuaryResetPlan {
  customTarget: number | null; // null = auto-use overrun or default target
  cadence: 'weekly' | 'monthly';
  periods: number; // e.g., 4 weeks or 3 months
  savedEntries: JanuaryRecoveryEntry[];
}

export interface HolidayWalletState {
  currency: CurrencyCode;
  totalBudget: number;
  categoryAllocations: Record<ExpenseCategory, number>;
  recipientLimits: Record<string, number>;
  gifts: GiftItem[];
  expenses: ExpenseItem[];
  januaryPlan: JanuaryResetPlan;
  isDemoMode: boolean;
  lastUpdated: string;
}

export type BudgetHealthStatus = 'within' | 'approaching' | 'near' | 'over';

export interface CategorySummary {
  category: ExpenseCategory;
  allocated: number;
  spent: number;
  planned: number;
  remaining: number;
  percentUsed: number;
  isOver: boolean;
}

export interface FinancialSummary {
  totalBudget: number;
  totalAllocated: number;
  unallocatedBudget: number;
  expensesTotal: number;
  purchasedGiftsTotal: number;
  totalSpent: number;
  plannedSpending: number;
  totalCommitted: number;
  remainingBalance: number;
  projectedBalance: number;
  percentUsed: number;
  projectedPercentUsed: number;
  healthStatus: BudgetHealthStatus;
  daysUntilChristmas: number;
  isChristmasDay: boolean;
  byCategory: CategorySummary[];
}

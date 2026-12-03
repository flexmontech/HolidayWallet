import { createDemoState, createEmptyState } from '../data/demoData';
import { ALL_CATEGORIES, CurrencyCode, HolidayWalletState } from '../types';

const STORAGE_KEY = 'holidaywallet_state_v1';

export function loadWalletState(): HolidayWalletState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const demo = createDemoState();
      saveWalletState(demo);
      return demo;
    }
    const parsed = JSON.parse(raw) as Partial<HolidayWalletState>;
    const fallback = createEmptyState(parsed.currency ?? CurrencyCode.USD);

    const allocations = { ...fallback.categoryAllocations };
    if (parsed.categoryAllocations) {
      for (const cat of ALL_CATEGORIES) {
        if (typeof parsed.categoryAllocations[cat] === 'number') {
          allocations[cat] = Math.max(0, parsed.categoryAllocations[cat]);
        }
      }
    }

    return {
      currency: parsed.currency ?? fallback.currency,
      totalBudget:
        typeof parsed.totalBudget === 'number' ? Math.max(0, parsed.totalBudget) : fallback.totalBudget,
      categoryAllocations: allocations,
      recipientLimits: parsed.recipientLimits ?? {},
      gifts: Array.isArray(parsed.gifts) ? parsed.gifts : [],
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
      januaryPlan: parsed.januaryPlan
        ? {
            customTarget:
              parsed.januaryPlan.customTarget === null ||
              typeof parsed.januaryPlan.customTarget === 'number'
                ? parsed.januaryPlan.customTarget
                : 300,
            cadence: parsed.januaryPlan.cadence === 'monthly' ? 'monthly' : 'weekly',
            periods:
              typeof parsed.januaryPlan.periods === 'number' && parsed.januaryPlan.periods >= 1
                ? parsed.januaryPlan.periods
                : 4,
            savedEntries: Array.isArray(parsed.januaryPlan.savedEntries)
              ? parsed.januaryPlan.savedEntries
              : [],
          }
        : fallback.januaryPlan,
      isDemoMode: Boolean(parsed.isDemoMode),
      lastUpdated: parsed.lastUpdated ?? new Date().toISOString(),
    };
  } catch {
    return createDemoState();
  }
}

export function saveWalletState(state: HolidayWalletState): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...state,
        lastUpdated: new Date().toISOString(),
      })
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearWalletStorage(): HolidayWalletState {
  const empty = createEmptyState();
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(empty));
  } catch {
    // Ignore
  }
  return empty;
}

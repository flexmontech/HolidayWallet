import { useEffect, useMemo, useState } from 'react';
import { AppShell } from './components/AppShell';
import { BudgetPlannerView } from './components/BudgetPlannerView';
import { DashboardView } from './components/DashboardView';
import { ExpenseTrackerView } from './components/ExpenseTrackerView';
import { GiftPlannerView } from './components/GiftPlannerView';
import { JanuaryResetView } from './components/JanuaryResetView';
import { LandingPage } from './components/LandingPage';
import { QuickAddModal, QuickModalMode } from './components/QuickAddModal';
import { SettingsView } from './components/SettingsView';
import { createDemoState, createEmptyState } from './data/demoData';
import { clearWalletStorage, loadWalletState, saveWalletState } from './storage/localStore';
import {
  AppView,
  CurrencyCode,
  ExpenseCategory,
  ExpenseItem,
  GiftItem,
  HolidayWalletState,
  JanuaryResetPlan,
} from './types';
import { computeFinancialSummary } from './utils/finance';

export default function App() {
  const [state, setState] = useState<HolidayWalletState>(() => loadWalletState());
  const [showApp, setShowApp] = useState<boolean>(false);
  const [activeView, setActiveView] = useState<AppView>(AppView.Dashboard);
  const [quickModalMode, setQuickModalMode] = useState<QuickModalMode>(null);

  useEffect(() => {
    saveWalletState(state);
  }, [state]);

  const summary = useMemo(() => computeFinancialSummary(state), [state]);

  const existingRecipients = useMemo(() => {
    const set = new Set<string>([
      ...Object.keys(state.recipientLimits),
      ...state.gifts.map((g) => g.recipient),
    ]);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [state.gifts, state.recipientLimits]);

  const handleAddExpense = (expense: Omit<ExpenseItem, 'id'>) => {
    const newItem: ExpenseItem = {
      ...expense,
      id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setState((prev) => ({
      ...prev,
      expenses: [newItem, ...prev.expenses],
    }));
  };

  const handleUpdateExpense = (updated: ExpenseItem) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === updated.id ? updated : e)),
    }));
  };

  const handleDeleteExpense = (id: string) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
  };

  const handleAddGift = (gift: Omit<GiftItem, 'id'>, recipientLimit?: number) => {
    const newGift: GiftItem = {
      ...gift,
      id: `gift-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setState((prev) => {
      const nextLimits = { ...prev.recipientLimits };
      if (recipientLimit !== undefined) {
        nextLimits[gift.recipient] = recipientLimit;
      }
      return {
        ...prev,
        gifts: [newGift, ...prev.gifts],
        recipientLimits: nextLimits,
      };
    });
  };

  const handleUpdateGift = (updated: GiftItem, recipientLimit?: number) => {
    setState((prev) => {
      const nextLimits = { ...prev.recipientLimits };
      if (recipientLimit !== undefined) {
        nextLimits[updated.recipient] = recipientLimit;
      }
      return {
        ...prev,
        gifts: prev.gifts.map((g) => (g.id === updated.id ? updated : g)),
        recipientLimits: nextLimits,
      };
    });
  };

  const handleDeleteGift = (id: string) => {
    setState((prev) => ({
      ...prev,
      gifts: prev.gifts.filter((g) => g.id !== id),
    }));
  };

  const handleSetRecipientLimit = (recipient: string, limit: number | null) => {
    setState((prev) => {
      const nextLimits = { ...prev.recipientLimits };
      if (limit === null) {
        delete nextLimits[recipient];
      } else {
        nextLimits[recipient] = limit;
      }
      return {
        ...prev,
        recipientLimits: nextLimits,
      };
    });
  };

  const handleUpdateTotalBudget = (newBudget: number) => {
    setState((prev) => ({
      ...prev,
      totalBudget: Math.max(0, newBudget),
    }));
  };

  const handleUpdateCategoryAllocation = (category: ExpenseCategory, amount: number) => {
    setState((prev) => ({
      ...prev,
      categoryAllocations: {
        ...prev.categoryAllocations,
        [category]: Math.max(0, amount),
      },
    }));
  };

  const handleUpdateJanuaryPlan = (
    updater: (prev: JanuaryResetPlan) => JanuaryResetPlan
  ) => {
    setState((prev) => ({
      ...prev,
      januaryPlan: updater(prev.januaryPlan),
    }));
  };

  const handleUpdateCurrency = (currency: CurrencyCode) => {
    setState((prev) => ({
      ...prev,
      currency,
    }));
  };

  const handleResetDemoData = () => {
    const demo = createDemoState();
    setState(demo);
  };

  const handleClearAllData = () => {
    const empty = clearWalletStorage();
    setState(empty);
  };

  const handleStartFreshFromLanding = (budget: number) => {
    const fresh = createEmptyState(state.currency);
    fresh.totalBudget = budget;
    setState(fresh);
    setActiveView(AppView.Dashboard);
    setShowApp(true);
  };

  const handleLoadDemoFromLanding = () => {
    setState(createDemoState());
    setActiveView(AppView.Dashboard);
    setShowApp(true);
  };

  if (!showApp) {
    return (
      <LandingPage
        state={state}
        summary={summary}
        onEnterApp={() => {
          setActiveView(AppView.Dashboard);
          setShowApp(true);
        }}
        onStartFresh={handleStartFreshFromLanding}
        onLoadDemo={handleLoadDemoFromLanding}
      />
    );
  }

  return (
    <>
      <AppShell
        activeView={activeView}
        state={state}
        summary={summary}
        onSelectView={setActiveView}
        onBackToHome={() => setShowApp(false)}
        onOpenQuickModal={setQuickModalMode}
      >
        {activeView === AppView.Dashboard && (
          <DashboardView
            state={state}
            summary={summary}
            onNavigate={setActiveView}
            onOpenQuickModal={setQuickModalMode}
          />
        )}

        {activeView === AppView.BudgetPlanner && (
          <BudgetPlannerView
            state={state}
            summary={summary}
            onUpdateTotalBudget={handleUpdateTotalBudget}
            onUpdateCategoryAllocation={handleUpdateCategoryAllocation}
          />
        )}

        {activeView === AppView.GiftPlanner && (
          <GiftPlannerView
            state={state}
            onAddGift={handleAddGift}
            onUpdateGift={handleUpdateGift}
            onDeleteGift={handleDeleteGift}
            onSetRecipientLimit={handleSetRecipientLimit}
          />
        )}

        {activeView === AppView.ExpenseTracker && (
          <ExpenseTrackerView
            state={state}
            summary={summary}
            onAddExpense={handleAddExpense}
            onUpdateExpense={handleUpdateExpense}
            onDeleteExpense={handleDeleteExpense}
          />
        )}

        {activeView === AppView.JanuaryReset && (
          <JanuaryResetView
            state={state}
            summary={summary}
            onUpdateJanuaryPlan={handleUpdateJanuaryPlan}
          />
        )}

        {activeView === AppView.Settings && (
          <SettingsView
            state={state}
            onUpdateCurrency={handleUpdateCurrency}
            onUpdateBudget={handleUpdateTotalBudget}
            onResetDemoData={handleResetDemoData}
            onClearAllData={handleClearAllData}
          />
        )}
      </AppShell>

      <QuickAddModal
        mode={quickModalMode}
        currency={state.currency}
        currentBudget={state.totalBudget}
        existingRecipients={existingRecipients}
        recipientLimits={state.recipientLimits}
        onClose={() => setQuickModalMode(null)}
        onAddExpense={handleAddExpense}
        onAddGift={handleAddGift}
        onUpdateBudget={handleUpdateTotalBudget}
      />
    </>
  );
}

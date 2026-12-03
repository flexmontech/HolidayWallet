import React, { useState } from 'react';
import {
  CalendarHeart,
  Gift,
  Home,
  LayoutDashboard,
  Menu,
  PieChart,
  Plus,
  Receipt,
  Settings,
  X,
} from 'lucide-react';
import { AppView, FinancialSummary, HolidayWalletState } from '../types';
import { formatCurrency } from '../utils/finance';
import { GoldLogo } from './GoldLogo';
import { QuickModalMode } from './QuickAddModal';

interface AppShellProps {
  activeView: AppView;
  state: HolidayWalletState;
  summary: FinancialSummary;
  onSelectView: (view: AppView) => void;
  onBackToHome: () => void;
  onOpenQuickModal: (mode: QuickModalMode) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { view: AppView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { view: AppView.Dashboard, label: 'Dashboard', icon: LayoutDashboard },
  { view: AppView.BudgetPlanner, label: 'Budget Planner', icon: PieChart },
  { view: AppView.GiftPlanner, label: 'Gift Planner', icon: Gift },
  { view: AppView.ExpenseTracker, label: 'Expenses', icon: Receipt },
  { view: AppView.JanuaryReset, label: 'January Reset', icon: CalendarHeart },
  { view: AppView.Settings, label: 'Settings', icon: Settings },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeView,
  state,
  summary,
  onSelectView,
  onBackToHome,
  onOpenQuickModal,
  children,
}) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const activeNavLabel =
    NAV_ITEMS.find((n) => n.view === activeView)?.label ?? 'Dashboard';

  const handleNavClick = (view: AppView) => {
    onSelectView(view);
    setMobileNavOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#2B241D] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#E9D6B9] bg-[#F5E9DC]/55">
        <div className="h-16 px-5 flex items-center border-b border-[#E9D6B9]/70">
          <button
            type="button"
            onClick={onBackToHome}
            className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AD62] rounded-md cursor-pointer"
          >
            <GoldLogo size="sm" showWordmark />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNavClick(item.view)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'gold-metallic-surface text-[#2B241D] font-semibold shadow-sm'
                    : 'text-[#5C5044] hover:bg-[#FAF9F6]/80 hover:text-[#2B241D]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E9D6B9]/70 space-y-3">
          <div className="rounded-xl bg-[#FAF9F6] border border-[#E9D6B9] p-3.5">
            <div className="flex items-center justify-between text-xs text-[#7A6C5E]">
              <span>Available</span>
              <span className="font-mono-num font-semibold text-[#2B241D]">
                {formatCurrency(summary.remainingBalance, state.currency)}
              </span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-[#F5E9DC] overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  summary.percentUsed >= 100 ? 'bg-[#C85A66]' : 'gold-metallic-surface'
                }`}
                style={{ width: `${Math.min(100, Math.max(0, summary.percentUsed))}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-[#7A6C5E]">
              {state.isDemoMode
                ? 'Demo mode · Saved locally in browser'
                : 'Saved locally on this device'}
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToHome}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-[#5C5044] hover:bg-[#FAF9F6] border border-transparent hover:border-[#E9D6B9] transition-colors cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            Public Homepage
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top App Bar */}
        <header className="sticky top-0 z-30 h-16 bg-[#FAF9F6]/92 backdrop-blur-md border-b border-[#E9D6B9] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
              className="lg:hidden p-2 rounded-lg border border-[#E9D6B9] text-[#2B241D] hover:bg-[#F5E9DC]"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[#7A6C5E] whitespace-nowrap">
                HolidayWallet
              </span>
              <span className="hidden sm:inline text-[#D6AD62]" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[#2B241D] truncate">{activeNavLabel}</span>
              {state.isDemoMode && (
                <span className="hidden md:inline text-xs text-[#9A722A] ml-2 whitespace-nowrap">
                  · Demo Data Active
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenQuickModal('expense')}
              className="gold-metallic-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Expense</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenQuickModal('gift')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#FAF9F6] border border-[#D6AD62]/70 text-[#2B241D] hover:bg-[#F5E9DC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Gift className="w-3.5 h-3.5 text-[#9A722A]" />
              <span>Gift</span>
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="lg:hidden border-b border-[#E9D6B9] bg-[#F5E9DC]/85 px-4 py-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.view;
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => handleNavClick(item.view)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                    isActive
                      ? 'gold-metallic-surface text-[#2B241D] font-semibold'
                      : 'text-[#5C5044] hover:bg-[#FAF9F6]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                onBackToHome();
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#5C5044] hover:bg-[#FAF9F6]"
            >
              <Home className="w-4 h-4" />
              <span>Public Homepage</span>
            </button>
          </div>
        )}

        {/* Viewport Container */}
        <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
};

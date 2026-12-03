import React, { useState } from 'react';
import {
  ArrowRight,
  CalendarHeart,
  CheckCircle2,
  CreditCard,
  Gift,
  Menu,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { FinancialSummary, HolidayWalletState } from '../types';
import { formatCurrency } from '../utils/finance';
import { GoldLogo } from './GoldLogo';

interface LandingPageProps {
  state: HolidayWalletState;
  summary: FinancialSummary;
  onEnterApp: () => void;
  onStartFresh: (budget: number) => void;
  onLoadDemo: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  state,
  summary,
  onEnterApp,
  onStartFresh,
  onLoadDemo,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const [customBudgetInput, setCustomBudgetInput] = useState(String(state.totalBudget || 1500));

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleStartFreshSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(customBudgetInput);
    const safeBudget = Number.isFinite(parsed) && parsed > 0 ? parsed : 1500;
    onStartFresh(safeBudget);
    setSignInOpen(false);
  };

  const hasSavedActivity = state.expenses.length > 0 || state.gifts.length > 0;

  return (
    <div id="top" className="min-h-screen bg-[#FAF9F6] text-[#2B241D]">
      {/* Top Navigation Bar — Clean 3-Zone Contract */}
      <header className="sticky top-0 z-40 border-b border-[#E9D6B9]/70 bg-[#FAF9F6]/92 backdrop-blur-md">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark only */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('top');
            }}
            className="whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AD62] rounded-md"
          >
            <GoldLogo size="sm" showWordmark />
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C5044]">
            <button
              type="button"
              onClick={() => scrollToSection('top')}
              className="hover:text-[#2B241D] hover:underline underline-offset-4 decoration-[#D6AD62] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-[#2B241D] hover:underline underline-offset-4 decoration-[#D6AD62] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-[#2B241D] hover:underline underline-offset-4 decoration-[#D6AD62] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="hover:text-[#2B241D] hover:underline underline-offset-4 decoration-[#D6AD62] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => setSignInOpen(true)}
              className="hover:text-[#2B241D] hover:underline underline-offset-4 decoration-[#D6AD62] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          </nav>

          {/* Zone 3: Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onEnterApp}
              className="gold-metallic-btn px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Get Started
            </button>
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg border border-[#E9D6B9] text-[#2B241D] hover:bg-[#F5E9DC] transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E9D6B9]/70 bg-[#FAF9F6] px-5 py-4 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => scrollToSection('top')}
              className="text-left py-2 text-sm font-medium text-[#2B241D]"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="text-left py-2 text-sm font-medium text-[#2B241D]"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="text-left py-2 text-sm font-medium text-[#2B241D]"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="text-left py-2 text-sm font-medium text-[#2B241D]"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setSignInOpen(true);
              }}
              className="text-left py-2 text-sm font-medium text-[#9A722A]"
            >
              Sign In
            </button>
          </div>
        )}
      </header>

      {/* Hero Section with Travelling Horizontal Gold Shimmer */}
      <section className="gold-hero-shimmer bg-gradient-to-b from-[#F5E9DC] via-[#F9F2EA] to-[#FAF9F6] border-b border-[#E9D6B9]/60">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Hero Column */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="mb-7 inline-flex items-center gap-4 self-start rounded-2xl bg-[#FAF9F6]/85 border border-[#E9D6B9] px-5 py-3.5 shadow-sm">
                <GoldLogo size="lg" showWordmark={false} showGlints />
                <div>
                  <div className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#2B241D]">
                    HolidayWallet
                  </div>
                  <p className="text-xs sm:text-sm text-[#7A6C5E]">
                    Personal December Budget &amp; Gift Companion
                  </p>
                </div>
              </div>

              <h1
                className="font-display font-bold tracking-tight text-[#2B241D] leading-[1.06] mb-5"
                style={{ fontSize: 'clamp(2.5rem, 4.4vw, 4.1rem)', textWrap: 'balance' }}
              >
                Celebrate More. Stress Less.
              </h1>

              <p className="text-base sm:text-lg text-[#5C5044] leading-relaxed max-w-xl mb-8">
                Your holiday spending companion. Plan your gifts, manage your budget and enjoy the
                season without losing control of your finances.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onEnterApp}
                  className="gold-metallic-btn inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl text-base font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-base font-medium bg-[#FAF9F6] text-[#2B241D] border border-[#D6AD62]/60 hover:bg-[#F5E9DC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore Features
                </button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-[#7A6C5E]">
                <span>Stored privately on your device</span>
                <span aria-hidden="true">·</span>
                <span>No bank logins required</span>
                <span aria-hidden="true">·</span>
                <span>CSV export included</span>
              </div>
            </div>

            {/* Right Hero Column — Live Wallet Snapshot */}
            <div className="lg:col-span-5 flex items-stretch">
              <div className="w-full rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-6 sm:p-8 flex flex-col justify-between shadow-[0_12px_36px_rgba(148,108,38,0.08)]">
                <div>
                  <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#E9D6B9]/70">
                    <div>
                      <p className="text-xs font-medium text-[#7A6C5E]">Seasonal Overview</p>
                      <h2 className="font-display text-2xl font-bold text-[#2B241D] mt-0.5">
                        December Budget Ledger
                      </h2>
                    </div>
                    <span className="font-mono-num text-xs font-medium px-2.5 py-1 rounded-md bg-[#BFD3E2]/55 text-[#2E5A78] whitespace-nowrap">
                      {summary.isChristmasDay
                        ? 'Christmas Day'
                        : `${summary.daysUntilChristmas} days left`}
                    </span>
                  </div>

                  {/* Primary Metric */}
                  <div className="py-6 border-b border-[#E9D6B9]/60">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-sm text-[#5C5044]">Remaining Available</span>
                      <span className="font-mono-num text-3xl font-semibold text-[#2B241D]">
                        {formatCurrency(summary.remainingBalance, state.currency)}
                      </span>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs text-[#7A6C5E] mb-2">
                        <span>
                          Spent {formatCurrency(summary.totalSpent, state.currency)} of{' '}
                          {formatCurrency(summary.totalBudget, state.currency)}
                        </span>
                        <span className="font-mono-num font-semibold text-[#2B241D]">
                          {summary.percentUsed.toFixed(0)}%
                        </span>
                      </div>
                      <div className="h-3 w-full rounded-full bg-[#F5E9DC] overflow-hidden border border-[#E9D6B9]/70">
                        <div
                          className="h-full rounded-full gold-metallic-surface gold-progress-shimmer transition-all duration-300"
                          style={{ width: `${Math.min(100, Math.max(4, summary.percentUsed))}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Category Swatch Preview */}
                  <div className="py-5 space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2.5">
                        <span className="w-3 h-3 rounded-sm bg-[#D6AD62]" aria-hidden="true" />
                        <span className="text-[#5C5044]">Gifts &amp; Wrapping</span>
                      </div>
                      <span className="font-mono-num font-medium text-[#2B241D]">
                        {formatCurrency(summary.purchasedGiftsTotal, state.currency)} spent
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2.5">
                        <span className="w-3 h-3 rounded-sm bg-[#BFD3E2]" aria-hidden="true" />
                        <span className="text-[#5C5044]">Planned Gift Commitments</span>
                      </div>
                      <span className="font-mono-num font-medium text-[#2B241D]">
                        {formatCurrency(summary.plannedSpending, state.currency)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2.5">
                        <span className="w-3 h-3 rounded-sm bg-[#D9C8DE]" aria-hidden="true" />
                        <span className="text-[#5C5044]">Travel, Dining &amp; Decor</span>
                      </div>
                      <span className="font-mono-num font-medium text-[#2B241D]">
                        {formatCurrency(summary.expensesTotal, state.currency)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E9D6B9]/70 flex items-center justify-between gap-4">
                  <span className="text-xs text-[#7A6C5E]">
                    {state.isDemoMode ? 'Showing sample December budget' : 'Your saved local wallet'}
                  </span>
                  <button
                    type="button"
                    onClick={onEnterApp}
                    className="text-sm font-semibold text-[#9A722A] hover:text-[#2B241D] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Open Dashboard
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Asymmetric Bento Section */}
      <section id="features" className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-medium text-[#9A722A] mb-2">Designed for December Clarity</p>
          <h2
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#2B241D]"
            style={{ textWrap: 'balance' }}
          >
            Everything you need to enjoy the season without financial guesswork.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Wide */}
          <div className="md:col-span-2 rounded-2xl bg-[#F5E9DC]/70 border border-[#E9D6B9] p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl gold-metallic-surface flex items-center justify-center mb-5 text-[#2B241D]">
                <CreditCard className="w-5 h-5" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#2B241D] mb-2">
                Holiday budgeting made simple
              </h3>
              <p className="text-[#5C5044] leading-relaxed max-w-xl">
                Set one clear seasonal limit, divide it across Gifts, Food &amp; Groceries, Travel,
                Decorations, Entertainment, Clothing, and Family, and see your available balance
                adjust instantly with every entry.
              </p>
            </div>
            <div className="mt-6 pt-5 border-t border-[#E9D6B9] flex flex-wrap gap-6 text-sm text-[#5C5044]">
              <span>8 holiday categories</span>
              <span aria-hidden="true">·</span>
              <span>Separate actual vs planned totals</span>
              <span aria-hidden="true">·</span>
              <span>Instant remaining balance</span>
            </div>
          </div>

          {/* Card 2: Blush accent */}
          <div className="rounded-2xl bg-[#E8C2C4]/25 border border-[#E8C2C4] p-7 sm:p-8">
            <div className="w-10 h-10 rounded-xl bg-[#E8C2C4]/70 flex items-center justify-center mb-5 text-[#2B241D]">
              <Gift className="w-5 h-5" />
            </div>
            <h3 className="font-display text-2xl font-bold text-[#2B241D] mb-2">
              Gift planning &amp; shopping lists
            </h3>
            <p className="text-[#5C5044] leading-relaxed">
              Assign spending limits per recipient, compare estimated versus actual costs, and track
              every item from Idea and Planned through Purchased, Wrapped, and Delivered.
            </p>
          </div>

          {/* Card 3: Powder blue accent */}
          <div className="rounded-2xl bg-[#BFD3E2]/30 border border-[#BFD3E2] p-7 sm:p-8">
            <div className="w-10 h-10 rounded-xl bg-[#BFD3E2]/80 flex items-center justify-center mb-5 text-[#2B241D]">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="font-display text-2xl font-bold text-[#2B241D] mb-2">
              Real-time spending visibility
            </h3>
            <p className="text-[#5C5044] leading-relaxed">
              Record holiday expenses in seconds from any screen. Your category bars, remaining
              allowance, and gift commitments recalculate automatically.
            </p>
          </div>

          {/* Card 4: Lilac accent */}
          <div className="rounded-2xl bg-[#D9C8DE]/30 border border-[#D9C8DE] p-7 sm:p-8">
            <div className="w-10 h-10 rounded-xl bg-[#D9C8DE]/80 flex items-center justify-center mb-5 text-[#2B241D]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-display text-2xl font-bold text-[#2B241D] mb-2">
              Avoid holiday overspending
            </h3>
            <p className="text-[#5C5044] leading-relaxed">
              Calm visual checkpoints appear when spending reaches 75%, 90%, and 100% of your
              budget so you can adjust early instead of discovering surprises in January.
            </p>
          </div>

          {/* Card 5: Champagne Gold */}
          <div className="rounded-2xl bg-[#FAF9F6] border border-[#D6AD62]/70 p-7 sm:p-8">
            <div className="w-10 h-10 rounded-xl gold-metallic-surface flex items-center justify-center mb-5 text-[#2B241D]">
              <CalendarHeart className="w-5 h-5" />
            </div>
            <h3 className="font-display text-2xl font-bold text-[#2B241D] mb-2">
              January Reset recovery plan
            </h3>
            <p className="text-[#5C5044] leading-relaxed">
              Turn your final December balance into a straightforward weekly or monthly January
              savings schedule and track your progress into the new year.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="bg-[#F5E9DC]/55 border-y border-[#E9D6B9]/70 py-16 sm:py-24"
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-medium text-[#9A722A] mb-2">How It Works</p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#2B241D]"
              style={{ textWrap: 'balance' }}
            >
              Four practical steps from December planning to January peace of mind.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01. Set Your Budget',
                desc: 'Enter your total holiday spending limit and distribute allowances across gifts, meals, travel, and gatherings.',
              },
              {
                step: '02. Plan Gifts & Limits',
                desc: 'List recipients, set individual spending caps, and use the shopping checklist as you purchase and wrap.',
              },
              {
                step: '03. Log Expenses Live',
                desc: 'Add everyday holiday costs with Quick Add buttons to watch your remaining balance and 75% / 90% alerts.',
              },
              {
                step: '04. Prepare January Reset',
                desc: 'Review your final holiday position and pick a simple weekly or monthly savings target for January.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-6 flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-display text-xl font-bold text-[#2B241D] mb-3">
                    {item.step}
                  </h3>
                  <p className="text-sm text-[#5C5044] leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About & Privacy Section */}
      <section id="about" className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <p className="text-sm font-medium text-[#9A722A] mb-2">About HolidayWallet</p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#2B241D] mb-5"
              style={{ textWrap: 'balance' }}
            >
              A lightweight companion built for real life, not complicated spreadsheets.
            </h2>
            <p className="text-[#5C5044] leading-relaxed mb-4">
              HolidayWallet focuses exclusively on seasonal clarity. There are no bank account
              passwords to hand over, no noisy investment charts, and no monthly subscriptions.
            </p>
            <p className="text-[#5C5044] leading-relaxed mb-6">
              Everything you enter is saved directly inside your browser using localStorage so it
              stays on your device across refreshes. Whenever you want a backup or spreadsheet copy,
              export your gifts and expenses to CSV in one click.
            </p>
            <div className="flex flex-wrap gap-6 text-sm text-[#2B241D] font-medium">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#9A722A]" />
                Interactive demo data ready to explore
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#9A722A]" />
                Instant CSV export for gifts &amp; expenses
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#F5E9DC] border border-[#D6AD62]/70 p-8 gold-hero-shimmer">
              <div className="inline-flex items-center gap-2 text-sm font-medium text-[#9A722A] mb-3">
                <Sparkles className="w-4 h-4" />
                <span>Ready for a calmer season?</span>
              </div>
              <h3 className="font-display text-3xl font-bold text-[#2B241D] mb-3">
                Start your holiday plan in under a minute.
              </h3>
              <p className="text-sm text-[#5C5044] leading-relaxed mb-6">
                Open the dashboard with pre-loaded sample data to test every feature, or set your own
                budget right away.
              </p>
              <button
                type="button"
                onClick={onEnterApp}
                className="gold-metallic-btn w-full py-3.5 px-6 rounded-xl text-base font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Get Started Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E9D6B9]/80 bg-[#FAF9F6] py-10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex flex-col gap-1.5">
            <GoldLogo size="sm" showWordmark />
            <p className="text-xs text-[#7A6C5E]">
              Celebrate More. Stress Less. Local browser storage keeps your seasonal plan on your device.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-sm text-[#5C5044]">
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-[#2B241D] cursor-pointer"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-[#2B241D] cursor-pointer"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="hover:text-[#2B241D] cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={onEnterApp}
              className="font-semibold text-[#9A722A] hover:text-[#2B241D] cursor-pointer"
            >
              Open App
            </button>
          </div>
        </div>
      </footer>

      {/* Sign In / Resume Wallet Modal */}
      {signInOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241D]/30 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="signin-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#FAF9F6] border border-[#E9D6B9] p-6 sm:p-7 shadow-xl">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 id="signin-modal-title" className="font-display text-2xl font-bold text-[#2B241D]">
                  Access Your HolidayWallet
                </h2>
                <p className="text-xs text-[#7A6C5E] mt-1">
                  No password needed — your wallet is stored locally in this browser.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSignInOpen(false)}
                aria-label="Close dialog"
                className="p-1.5 rounded-lg text-[#7A6C5E] hover:bg-[#F5E9DC] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {hasSavedActivity && (
                <button
                  type="button"
                  onClick={() => {
                    setSignInOpen(false);
                    onEnterApp();
                  }}
                  className="gold-metallic-btn w-full py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-between cursor-pointer"
                >
                  <span>
                    Continue {state.isDemoMode ? 'Demo Session' : 'Your Saved Wallet'} (
                    {formatCurrency(state.totalBudget, state.currency)})
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <form
                onSubmit={handleStartFreshSubmit}
                className="rounded-xl bg-[#F5E9DC]/65 border border-[#E9D6B9] p-4 space-y-3"
              >
                <label className="block text-sm font-medium text-[#2B241D]">
                  Start a clean personal budget
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={customBudgetInput}
                    onChange={(e) => setCustomBudgetInput(e.target.value)}
                    className="w-full rounded-lg bg-[#FAF9F6] border border-[#E9D6B9] px-3 py-2 text-sm font-mono-num text-[#2B241D] focus:outline-none focus:border-[#D6AD62]"
                    placeholder="1500"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#2B241D] text-[#FAF9F6] text-sm font-medium hover:bg-[#42382E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Start Fresh
                  </button>
                </div>
              </form>

              <button
                type="button"
                onClick={() => {
                  onLoadDemo();
                  setSignInOpen(false);
                }}
                className="w-full py-2.5 px-4 rounded-xl border border-[#E9D6B9] bg-[#FAF9F6] text-sm font-medium text-[#5C5044] hover:bg-[#F5E9DC] transition-colors cursor-pointer"
              >
                Load Sample December Demo Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

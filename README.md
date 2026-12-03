# HolidayWallet

**A simple holiday budgeting and gift-planning web app MVP.**

HolidayWallet helps users organise holiday spending in one place. Set a budget, plan gifts, record expenses, monitor available funds, and create a simple January recovery plan.

## MVP features

- **Dashboard** — view budget progress, spending, planned costs, and remaining funds.
- **Budget Planner** — set an overall budget and allocate amounts across spending categories.
- **Gift Planner** — organise gifts by recipient, estimate costs, record actual costs, track gift status, and set recipient limits.
- **Expense Tracker** — add, edit, and remove expenses by category and date.
- **January Reset** — create a weekly or monthly savings plan and record recovery contributions.
- **Settings** — choose a supported currency, update the budget, load demo data, or clear saved data.
- **Quick Add** — enter a gift, expense, or budget update without navigating through the full sections.

## Technology

- React
- TypeScript
- Vite
- Lucide React icons
- Browser local storage for app data

## Run locally

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Open the local address printed by Vite (the development script uses port 3000).

To create a build:

```bash
npm run build
```

To preview the build locally:

```bash
npm run preview
```

## Data and privacy

The current MVP saves wallet information in the browser's local storage on the device and browser being used. It does not provide account-based cloud synchronisation. Clearing browser storage or using a different browser/device may mean the saved information is not available. Use the app's clear-data setting carefully.

Do not enter sensitive financial account credentials or payment-card information.

## Project status

HolidayWallet is a **Web App MVP**. This repository documents the current MVP scope and implementation; it is not a claim of a fully featured commercial financial product.

## Project information

- **Project:** HolidayWallet
- **Type:** Web Application MVP
- **Developer:** FLEXMON LLC
- **Tagline:** Celebrate More. Stress Less.

## Intellectual property

@Flexmon Intellectual Property © FLEXMON LLC. All rights reserved. Proprietary work. Do not copy without prior written permission or signed contract.

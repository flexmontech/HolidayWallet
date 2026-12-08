@Flexmon Intellectual Property © FLEXMON LLC. All rights reserved. Proprietary work. Do not copy without prior written permission or signed contract.

# HolidayWallet

**Portfolio division:** Business Applications & Solutions

**A holiday budgeting and gift-planning web app MVP.**

HolidayWallet helps users organise holiday spending in one place. Set a budget, plan gifts, record expenses, monitor available funds and create a simple January recovery plan.

## Core capabilities

- **Dashboard:** view budget progress, spending, planned costs and remaining funds.
- **Budget planner:** set an overall budget and allocate amounts across spending categories.
- **Gift planner:** organise gifts by recipient, estimate and record costs, track gift status and set recipient limits.
- **Expense tracker:** add, edit and remove expenses by category and date.
- **January reset:** create a weekly or monthly savings plan and record recovery contributions.
- **Settings:** choose a supported currency, update the budget, load demo data or clear saved data.
- **Quick add:** enter a gift, expense or budget update without navigating through the full sections.

## Technology

- React and TypeScript
- Vite
- Lucide React icons
- Browser local storage for app data

## Data and privacy

The current MVP saves wallet information in browser local storage on the device and browser being used. It does not provide account-based cloud synchronisation. Clearing browser storage or using a different browser or device may mean saved information is unavailable.

Use the app's clear-data setting carefully. Do not enter sensitive financial account credentials or payment-card information.

## Local development

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

## Project status

**Web application MVP.** This repository documents the current MVP scope and implementation.

**Tagline:** Celebrate More. Stress Less.

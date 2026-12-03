# HolidayWallet — MVP Overview

## What it is

HolidayWallet is a personal holiday budgeting and gift-planning web app MVP. It brings basic holiday budget planning, gift organisation, expense tracking, and a January reset plan into one interface.

## Main sections

| Section | Purpose |
|---|---|
| Dashboard | Review budget health, spending, planned costs, and remaining funds |
| Budget Planner | Set a total budget and category allocations |
| Gift Planner | Track recipients, gift costs, recipient limits, and gift progress |
| Expense Tracker | Record, edit, and delete expenses |
| January Reset | Set a weekly or monthly recovery target and record contributions |
| Settings | Manage currency, budget, demo data, and saved app data |

## Supported currencies

USD, CAD, GBP, EUR, and AUD.

## Data handling

The MVP stores its app state in browser local storage. Data is local to the browser profile and device; the current implementation does not provide cross-device cloud synchronisation or user accounts.

## Technology

React, TypeScript, and Vite, with Lucide React icons. See `package.json` for the dependency list and available scripts.

## MVP boundaries

HolidayWallet is a budgeting and organisation tool. It is not a bank, payment processor, accounting system, or provider of financial advice.

@Flexmon Intellectual Property © FLEXMON LLC. All rights reserved. Proprietary work. Do not copy without prior written permission or signed contract.

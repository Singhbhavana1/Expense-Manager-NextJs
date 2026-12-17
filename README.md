# Expense Manager

A personal finance management application built with Next.js. Track expenses, manage budgets, and understand where your money goes.

## Live Demo

[**Open Expense Manager**](https://expense-manager-next-js.vercel.app/)

## Features

- User registration and login
- JWT-based authentication with secure HTTP-only cookies
- Protected dashboard and expense routes
- Create, view, update, and delete expenses
- Search and filter expenses
- Pagination for expense records
- Dashboard summary with expense totals and recent activity
- Category-wise expense breakdown
- Monthly expense overview
- Budget management
- Responsive interface
- Loading skeletons for data-loading states

## Tech Stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Data fetching:** SWR
- **Backend:** Next.js Route Handlers
- **Database:** PostgreSQL (Neon for production)
- **Authentication:** JWT with `jose`, password hashing with `bcryptjs`
- **Deployment:** Vercel

## Getting Started

### Prerequisites

- Node.js
- npm
- PostgreSQL database

### Installation

1. Clone the repository:

   ```bash
   git clone <your-github-repository-url>
   cd expense-manager
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env.local` file in the project root:

   ```env
   DATABASE_URL=your_postgresql_connection_string
   JWT_SECRET=your_secret_value
   ```

   Use your own database connection string and a strong, private JWT secret. Do not commit `.env.local` or share these values.

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

## Production Build

To create and run a production build locally:

```bash
npm run build
npm start
```

## Deployment

The application is deployed on Vercel:

[https://expense-manager-next-js.vercel.app/](https://expense-manager-next-js.vercel.app/)

Configure `DATABASE_URL` and `JWT_SECRET` in the Vercel project's Environment Variables. Keep all credentials private.

## Security Notes

- Never commit `.env.local`, database credentials, JWT secrets, or database export files.
- Do not put production secrets in source code.
- Use a production PostgreSQL database for the deployed application.

---

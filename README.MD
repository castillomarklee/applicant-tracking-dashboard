# Applicant Tracking Dashboard

A full-featured Applicant Tracking System (ATS) built with **Refine**, **Next.js 15**, and **Supabase** as the REST API backend.

---

## Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router)
- **Admin Framework:** [Refine v5](https://refine.dev/)
- **Backend:** [Supabase](https://supabase.com/) (PostgreSQL + REST API)
- **UI:** [shadcn/ui](https://ui.shadcn.com/) + [Tailwind CSS v4](https://tailwindcss.com/)
- **Table:** [TanStack Table v8](https://tanstack.com/table)
- **Forms:** [React Hook Form v7](https://react-hook-form.com/)
- **Notifications:** [Sonner](https://sonner.emilkowal.ski/)

---

## Setup Instructions

### Prerequisites

- Node.js >= 20
- npm or yarn
- A Supabase account and project

### 1. Clone the repository

```bash
git clone https://github.com/castillomarklee/applicant-tracking-dashboard.git
cd applicant-tracking-dashboard
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Backend Setup (Supabase)

### 1. Create a Supabase project

Go to [supabase.com](https://supabase.com), create a new project, and copy your **Project URL** and **anon public key** from **Settings → API**.

### 2. Create the tables

Run the following SQL in the **Supabase SQL Editor**:

```sql
-- Applicants table
create table applicants (
  id bigint generated always as identity primary key,
  first_name text,
  middle_name text,
  last_name text,
  email text,
  phone text,
  position text,
  applied_role text,
  years_of_exp text,
  expected_salary numeric,
  available_start_date date,
  skills text,
  status text default 'new',
  notes text,
  created_at timestamptz default now()
);

-- Interviews table
create table interviews (
  id bigint generated always as identity primary key,
  applicant_id bigint references applicants(id) on delete cascade,
  title text,
  interview_date date,
  interviewer text,
  status text default 'scheduled',
  notes text,
  created_at timestamptz default now()
);
```

### 3. Enable Row Level Security (optional)

For this exercise, you can disable RLS on both tables via **Table Editor → RLS** to allow public read/write, or configure policies as needed.

---

## Environment Variables

| Variable                        | Description                       |
| ------------------------------- | --------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Your Supabase project URL         |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon/public API key |

---

## Architecture

### Overview

```
src/
├── app/
│   ├── applicants/         # Applicant CRUD pages (list, create, edit, show)
│   ├── interviews/         # Interview CRUD pages (list, create, edit, show)
│   ├── dashboard/          # Dashboard with stats and summaries
│   └── _refine_context.tsx # Refine provider setup (resources, routing, notifications)
├── components/
│   ├── refine-ui/          # Reusable Refine-specific components (buttons, table, views)
│   └── ui/                 # shadcn/ui base components
└── providers/
    ├── data-provider/      # Supabase data provider
    └── access-control-provider/ # Mocked role-based access control
```

### Key Design Decisions

- **Refine as the data layer** — all server state (fetching, caching, mutations) is handled by Refine via React Query. No manual `useState` or `useEffect` for data fetching.
- **Supabase data provider** — `@refinedev/supabase` translates Refine's standard `getList`, `getOne`, `create`, `update`, `delete` calls into Supabase queries automatically.
- **Reusable view components** — `ListView`, `ShowView`, `CreateView`, `EditView` and their headers are shared across all resources for consistent layout and breadcrumb behavior.
- **Reusable action buttons** — `EditButton`, `DeleteButton`, `ShowButton`, `CreateButton` all integrate with access control and routing out of the box.

---

## API Integration Approach

Refine's `@refinedev/supabase` data provider is configured once in `src/providers/data-provider/index.ts` and registered globally in `_refine_context.tsx`. It handles:

- **Pagination** — translates `current` / `pageSize` into Supabase `range()` queries (server-side)
- **Filtering** — translates Refine filter objects into Supabase `.eq()`, `.contains()`, `.gte()` etc.
- **Sorting** — translates sorter arrays into Supabase `.order()` calls
- **CRUD** — maps to Supabase `.select()`, `.insert()`, `.update()`, `.delete()`

All list pages use `syncWithLocation: true` so filters, sorting, and pagination state are reflected in the URL and survive page refreshes.

---

## Features

- **Applicant Management** — full CRUD with search by name, filter by status, multi-column sorting, and server-side pagination
- **Interview Management** — linked to applicants, schedulable directly from the applicant detail page, with an interview list per applicant
- **Dashboard** — total applicants, applicants per status, 5 most recent applicants, upcoming interviews
- **Access Control** — mocked role-based access (Admin / Recruiter / Interviewer) controlling visibility of Create, Edit, and Delete actions
- **Notifications** — success and error toasts on all mutations via Sonner
- **Loading & Error States** — skeleton rows during table loads, error messages on fetch failure

---

## Access Control (Mocked)

Roles are controlled via a single constant in `src/providers/access-control-provider/index.ts`:

```ts
export const CURRENT_ROLE = 'admin'; // 'admin' | 'recruiter' | 'interviewer'
```

| Role          | Permissions                      |
| ------------- | -------------------------------- |
| `admin`       | list, show, create, edit, delete |
| `recruiter`   | list, show, create, edit         |
| `interviewer` | list, show                       |

---

## Challenges Encountered

- **Type safety with Refine hooks** — Refine's generic hooks (`useForm`, `useSelect`) use `BaseRecord` as a catch-all type. Accessing custom fields required defining explicit form value types and passing them as generics (e.g. `useForm<ApplicantFormValues>`) to avoid TypeScript errors on `FormField` name props.

- **Controlled Select components with async options** — When editing an interview, the applicant dropdown was showing blank because `useSelect` was gated behind a condition that waited for the interview data to load first. By the time options arrived, the Select had already rendered with no matching option. The fix was to always load applicants on mount and rely on `defaultValue` to include the current selection.

- **Native date input styling** — The browser-native calendar icon on `<input type="date">` is not easily styled. Absolute positioning via `::-webkit-calendar-picker-indicator` was needed to pin it to the right edge, combined with `filter: invert(1)` for dark mode compatibility.

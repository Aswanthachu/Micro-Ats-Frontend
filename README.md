# Micro-ATS: Next.js Scheduler Dashboard (Frontend)

This is the Next.js frontend application for the Micro-ATS recruitment platform. It features an interactive, high-fidelity UI panel to schedule interview slots, manage candidate pipelines, and view active schedules.

---

## Deployed Links
* **Frontend Dashboard**: [https://micro-ats-frontend-three.vercel.app/](https://micro-ats-frontend-three.vercel.app/)
* **Backend API**: [https://micro-ats-backend.vercel.app/](https://micro-ats-backend.vercel.app/)
* **Swagger API Documentation**: [https://micro-ats-backend.vercel.app/api-docs](https://micro-ats-backend.vercel.app/api-docs)

---

## Technology Stack (Frontend)
* **Core**: Next.js (App Router) & React
* **Theme Styling**: Tailwind CSS (custom dark/light tokens)
* **Components**: Radix UI primitives & custom components
* **Data Fetching & State Cache**: TanStack React Query (v5)
* **Icons**: Lucide React
* **Notifications**: React Hot Toast

---

## Modular UI Architecture
The dashboard UI is split into clean, single-responsibility components:
* **[Sidebar](src/components/dashboard/Sidebar.tsx)**: Manages layout tabs, navigation items, and display timezone indicators.
* **[StatCards](src/components/dashboard/StatCards.tsx)**: Displays counts of total candidates, interviewers, scheduled slots, and overlap conflicts prevented.
* **[ScheduleForm](src/components/dashboard/ScheduleForm.tsx)**: Assigns new slots with funnel stage options, auto-populated candidate statuses, and rendering a bar chart representing candidate stages.
* **[CalendarGrid](src/components/dashboard/CalendarGrid.tsx)**: Lists 7-day selector tabs, timeline schedules, cancellations, and rescheduling form overlays.
* **[CandidatesPool](src/components/dashboard/CandidatesPool.tsx)**: Lists candidate records, stage selectors, slot badges, email link redirection, and confirm-to-delete Dialog popups.
* **[InterviewersPool](src/components/dashboard/InterviewersPool.tsx)**: Lists interviewer panel logs and confirm-to-delete Dialog popups.

---

## Local Setup Guide

### 1. Configuration
Create a `.env.local` file inside the `frontend/` directory to configure the backend server endpoint:
```env
NEXT_PUBLIC_API_URL=http://localhost:4545
```

### 2. Dependency Installation
Navigate to the `frontend/` subdirectory and run:
```bash
npm install
```

### 3. Local Execution
Start the Next.js development server:
```bash
npm run dev
```
Open `http://localhost:3000` to view the scheduler dashboard.

### 4. Build and Compile checks
Verify TypeScript compilation and Next.js bundle optimizations:
```bash
npm run build
```

---

## Deploying to Vercel
1. Connect this project's git repository to Vercel.
2. In Vercel Project Settings, configure the **Root Directory** to `frontend`.
3. Set the Environment Variable `NEXT_PUBLIC_API_URL` to point to your deployed backend URL.
4. Deploy. Vercel will automatically compile the Next.js dashboard.

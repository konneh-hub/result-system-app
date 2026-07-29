# SLUGHUB

SLUGHUB is a secure, web-based University Result Management System designed to digitize and automate the entire academic result management process. It replaces manual and paper-based result workflows with a centralized, transparent, role-based platform that improves efficiency, accuracy, and accountability.

## Project Overview

SLUGHUB is built with:
- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- Prisma ORM with SQLite
- Redis for session/cache support
- Auth.js for authentication
- React Query and TanStack Table for data fetching and tables
- React Hook Form and Zod for form handling and validation
- ESLint, Prettier, Husky, and lint-staged for developer tooling

## Single Dashboard, Role-Based Access

All authenticated users are routed to the same dashboard. The visible menus, pages, data, and actions are controlled by each user's assigned role and permissions.

Key roles in SLUGHUB:
- University Administrator
- Head of Department (HoD)
- Lecturer
- Dean
- Exam Officer
- Student

## Academic Workflow

1. University Administrator configures the academic structure:
   - faculties
   - departments
   - programmes
   - academic sessions
   - semesters
   - grading systems
   - user accounts and role assignments

2. Head of Department assigns lecturers to specific courses.
3. Lecturers enter and submit course results.
4. HOD reviews and approves or returns results for correction.
5. Dean performs faculty-level review.
6. Exam Officer calculates GPA/CGPA, classification, and publishes results.
7. Students view published results, transcripts, and submit complaints.

## Audit, Notifications, and Compliance

Important events are logged for auditing, including:
- authentication events
- course allocation
- score entry
- approval actions
- result publication
- transcript generation

The architecture is designed for scalability, security, and extensibility.

## Folder Structure

This repository uses a clean architecture style with separate layers for UI, data, services, and shared domain definitions.

- `app/` — Next.js App Router routes and layouts
- `components/` — reusable UI and page components
- `lib/` — platform libraries for auth, db, redis, validation, permissions, and utilities
- `services/` — application service layer and business operations
- `hooks/` — reusable React hooks
- `types/` — shared type definitions and domain contracts
- `prisma/` — Prisma schema and database configuration

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment example:
   ```bash
   cp .env.example .env
   ```
3. Generate Prisma client:
   ```bash
   npm run prisma:generate
   ```
4. Run migrations:
   ```bash
   npm run prisma:migrate
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```

## Notes

No application pages have been created yet. The current scaffold includes the project architecture, core tooling, and foundational libraries for role-based authorization, auditing, and result processing.

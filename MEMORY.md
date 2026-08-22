# Dayflow HRMS — Global Project Memory

## Project Overview & Mission
**Dayflow** is a modern, modular, enterprise-grade Human Resource Management System (HRMS) designed to digitize and streamline employee onboarding, profile management, attendance tracking, leave workflows, payroll visibility, and HR/Admin operations.

## Tech Stack & Versions
- **Frontend**: React 18/19, TypeScript, Vite, Tailwind CSS v4, Lucide React (vector iconography), Recharts, jsPDF, jspdf-autotable, html2canvas, Axios
- **Backend**: Node.js, Express, TypeScript, Prisma ORM, JWT, bcryptjs, Zod
- **Database**: PostgreSQL (Production) / SQLite (Development zero-config), Redis (Cache/Sessions)
- **Deployment**: Docker, Docker Compose, Nginx, GitHub Actions CI/CD

## Architecture & Core Decisions
- **Tri-Folder Layout**: Clean separation into `frontend/`, `backend/`, and `database/`.
- **RBAC & Security**: Strict server-side role validation (`EMPLOYEE` vs `HR_ADMIN`). Employees are strictly scoped to self-data via JWT claims; Admins have organization-wide permissions.
- **Leave → Attendance Auto-Sync**: Approved leave automatically writes `LEAVE` status records into the attendance calendar inside an atomic database transaction.
- **GPS-Verified Geo-Attendance**: Real-time GPS coordinate logging (`navigator.geolocation`) on check-in with fraud prevention and attendance roster badges.
- **Dynamic HR Insights Engine**: Intelligent coverage risk analysis, workforce presence benchmarks, and GPS trust scoring.
- **Audit Logging**: Traceable logging of critical actions (login, leave approvals, attendance overrides, salary updates).
- **Interactive PDF Payslips**: Client and server integrated PDF salary slip generation.

## Progress & Roadmap
- [x] Initial Architecture & PRD Analysis
- [x] Implementation Plan Approval
- [x] Tier-1 Memory & Path Rules (`MEMORY.md`, `.agents/rules/`)
- [x] Backend Server & Prisma Schema setup
- [x] Database Seeding (Employees, 30-day Attendance, Leaves, Payroll, Audit Logs)
- [x] Backend REST API Routes & RBAC Middleware
- [x] Frontend React/Vite UI Architecture & Design System
- [x] Dashboards (Employee & Smart HR Admin with Intelligent Insights)
- [x] Attendance Module (Live Check-In/Out Widget & Weekly Matrix)
- [x] Leave & Time-Off Module (Approval Workflow & Auto-Sync)
- [x] Payroll & Salary Slip Module (Interactive PDF Generator)
- [x] Reports & Analytics Module (Trends, Weekday Absenteeism, CSV Export)
- [x] Audit Log Explorer & In-App Notifications
- [x] Docker, CI/CD Pipeline & Documentation
- [x] Push to GitHub `https://github.com/AM-iSMAIL/DAY-FLOW-ODOO`
- [x] Restructure into clean `frontend/`, `backend/`, and `database/` folders
- [x] Synchronize Collaborator Updates (GPS-verified attendance & HR anomaly detection)
- [x] Full-Stack Monorepo Vercel Deployment & 405 Method Not Allowed Resolution
- [x] Admin / HR Dashboard UI Redesign: Light Theme + Samsung One UI-inspired aesthetics (Clean whitespace, rounded squircle surfaces, high-contrast dark typography, smooth staggered entrances)
- [x] Admin Dashboard Polish: Collapsible 3-state Hamburger Navigation (Desktop Expanded `w-64` ↔ Desktop Collapsed Icon Rail `w-20` ↔ Mobile Overlay Drawer `w-72`), numeric count-up micro-interactions, and accessibility safeguards (`prefers-reduced-motion`)
- [x] Disconnected and permanently deleted Vercel project & all deployments from Vercel and local workspace
- [x] Synchronized Collaborator Updates (TanStack Start fullstack integration, Shadcn UI component suite, and improved same-day attendance re-check-in backend logic)

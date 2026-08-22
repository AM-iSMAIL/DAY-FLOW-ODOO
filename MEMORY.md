# Dayflow HRMS — Global Project Memory

## Project Overview & Mission
**Dayflow** is a modern, modular, enterprise-grade Human Resource Management System (HRMS) designed to digitize and streamline employee onboarding, profile management, attendance tracking, leave workflows, payroll visibility, and HR/Admin operations.

## Tech Stack & Versions
- **Frontend**: React 18/19, TypeScript, Vite, Tailwind CSS v4, Lucide React (vector iconography), Recharts, jsPDF, jspdf-autotable, html2canvas, Axios
- **Backend**: Node.js, Express, TypeScript, Prisma ORM, JWT, bcryptjs, Zod
- **Database**: PostgreSQL (Production) / SQLite (Development zero-config), Redis (Cache/Sessions)
- **Deployment**: Docker, Docker Compose, Nginx, GitHub Actions CI/CD

## Architecture & Core Decisions
- **Modular Monolith**: Clean separation into Auth, Employee, Attendance, Leave, Payroll, Reports, Audit, and Notification modules.
- **RBAC & Security**: Strict server-side role validation (`EMPLOYEE` vs `HR_ADMIN`). Employees are strictly scoped to self-data via JWT claims; Admins have organization-wide permissions.
- **Leave → Attendance Auto-Sync**: Approved leave automatically writes `LEAVE` status records into the attendance calendar inside an atomic database transaction.
- **Audit Logging**: Traceable logging of critical actions (login, leave approvals, attendance overrides, salary updates).
- **Interactive PDF Payslips**: Client and server integrated PDF salary slip generation.
- **Zero Placeholder Guarantee**: Realistic seed data, high-fidelity UI, vector icons (no emojis for system controls).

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
- [x] Production Build Verification (Server & Client compile cleanly)
- [ ] Git Commit & Push to `https://github.com/AM-iSMAIL/DAY-FLOW-ODOO`

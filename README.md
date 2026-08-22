# Dayflow — Human Resource Management System (HRMS)
> *Every workday, perfectly aligned.* (প্রতিদিন, aligned.)

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen.svg)]()
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black?logo=vercel)](https://frontend-kappa-five-v6rjsubw6f.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)]()
[![Stack](https://img.shields.io/badge/Tech-React19%20%7C%20Node.js%20%7C%20Prisma%20%7C%20PostgreSQL%20%7C%20Docker-blue.svg)]()

**Dayflow** is a modern, modular, enterprise-grade Human Resource Management System (HRMS) engineered for seamless employee onboarding, profile management, live attendance stopwatch tracking, automated leave workflows, payroll ledger automation, and executive HR intelligence.

---

## 🌟 System Architecture Overview

Dayflow is designed as a high-performance **Modular Monolith** with strict Role-Based Access Control (RBAC), atomic database transactions, and zero-latency automated sync workflows.

```
                                 ┌─────────────────────────────────┐
                                 │       USERS & CLIENT LAYER      │
                                 │   Employees & HR Administrators │
                                 └────────────────┬────────────────┘
                                                  │ HTTPS (TLS 1.3)
                                                  ▼
                                 ┌─────────────────────────────────┐
                                 │      NGINX / REVERSE PROXY      │
                                 │   Rate Limiting & Static Web    │
                                 └────────────────┬────────────────┘
                                                  │ REST API / JWT
                                                  ▼
 ┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
 │                                   DAYFLOW MODULAR BACKEND                                       │
 │                                                                                                 │
 │  ┌─────────────────┐   ┌──────────────────┐   ┌──────────────────┐   ┌───────────────────────┐  │
 │  │   Auth Module   │   │ Employee Profile │   │ Attendance Engine│   │ Leave & Auto-Sync     │  │
 │  │   JWT & RBAC    │   │ Dossier & Docs   │   │ Punch Stopwatch  │   │ Time-Off Management   │  │
 │  └────────┬────────┘   └────────┬─────────┘   └────────┬─────────┘   └───────────┬───────────┘  │
 │           │                     │                      │                         │              │
 │  ┌────────┴────────┐   ┌────────┴─────────┐   ┌────────┴─────────┐   ┌───────────┴───────────┐  │
 │  │ Payroll & Slips │   │ Smart Insights   │   │ Security Audit   │   │ In-App Notifications  │  │
 │  │ PDF Generator   │   │ Analytics Engine │   │ Immutable Logs   │   │ Real-time Alerts      │  │
 │  └─────────────────┘   └──────────────────┘   └──────────────────┘   └───────────────────────┘  │
 └────────────────────────────────────────────────┬────────────────────────────────────────────────┘
                                                  │ Prisma ORM (ACID Transactions)
                                                  ▼
                                 ┌─────────────────────────────────┐
                                 │       DATA & CACHING LAYER      │
                                 │  PostgreSQL Primary + Redis     │
                                 └─────────────────────────────────┘
```

---

## 🚀 Key Modules & Capabilities

### 1. 🔐 Authentication & Role-Based Access Control (RBAC)
- **Role Segregation**: Server-side enforced separation between `EMPLOYEE` and `HR_ADMIN`.
- **Zero-Trust Token Model**: JWT tokens with role claims; regular employees are strictly scoped to self-data.
- **One-Click Demo Switcher**: Instant switching between HR Admin (*Eleanor Vance*) and Employee (*Alex Rivers*) for rapid demonstration and review.

### 2. ⏱️ Attendance Management & Workday Stopwatch
- **Live Check-In / Check-Out Widget**: Real-time elapsed stopwatch tracking active shifts.
- **Automated Status Computation**: Evaluates total hours to calculate `PRESENT` (>=7.5h), `HALF_DAY` (4-7.5h), or `ABSENT`.
- **Organization Attendance Matrix**: Admin view with date range filters, department filtering, and CSV export.
- **Manual Attendance Override**: Authorized HR adjustments with mandatory audit trail explanation notes.

### 3. 🌴 Leave & Time-Off System with Auto-Sync
- **Multiple Leave Quotas**: Tracks balances across `Paid Annual Leave` (12-day quota), `Sick Leave` (8-day quota), and `Unpaid Casual Leave`.
- **Review Workflow**: One-click managerial Approve or Reject modal with admin comments.
- **Automated Attendance Sync**: Approving a leave request atomically updates the attendance roster with `LEAVE` status for the requested dates inside a database transaction.

### 4. 💰 Payroll & Interactive PDF Payslip Generator
- **Itemized Compensation**: Transparent breakdown of Basic Pay, House Rent Allowance (HRA), Special Allowances, Provident Fund (PF), and Income Tax (TDS).
- **Monthly Batch Payroll Run**: HR Administrators can generate and authorize payroll across the active workforce with one click.
- **Official PDF Payslip**: Generates crisp, downloadable, computer-verified salary slips formatted with company header and verification stamps using `jsPDF`.

### 5. 💡 Smart HR Dashboard & Intelligent Insights
- **Heuristic & AI Insights Engine**: Real-time operational highlights (e.g., *"Workforce presence at 96.2% today, exceeding benchmark"*, *"Absenteeism peaks on Mondays (6% vs 2% average)"*, *"3 pending leave requests require review"*).
- **Interactive Visual Charts**: 14-day attendance trends, department headcount distribution pie charts, and weekday absenteeism analysis with `Recharts`.

### 6. 🛡️ Security & Immutable Audit Logs
- **Comprehensive Traceability**: Logs every state-changing action (Logins, Leave Approvals, Salary Updates, Manual Attendance Adjustments) with user, IP address, and timestamp.

---

## 🔑 Demo Credentials

| Role | Email | Password | Employee ID | Department |
| :--- | :--- | :--- | :--- | :--- |
| **HR Admin** | `admin@dayflow.com` | `Admin@123` | `EMP-001` | Human Resources |
| **Senior Engineer** | `alex.rivers@dayflow.com` | `User@123` | `EMP-101` | Engineering |
| **Lead Designer** | `sarah.chen@dayflow.com` | `User@123` | `EMP-102` | Design |
| **Marketing Lead** | `marcus.vance@dayflow.com` | `User@123` | `EMP-103` | Marketing |
| **Financial Analyst**| `priya.patel@dayflow.com` | `User@123` | `EMP-104` | Finance |

*(Or simply use the **1-Click Demo Login** buttons on the Login page!)*

---

## 🛠️ Tech Stack & Prerequisites

### Frontend:
- **Framework**: React 18 / 19, Vite, TypeScript
- **Styling**: Tailwind CSS v4, Custom Glassmorphism Theme System
- **Icons**: Lucide React (Vector Iconography)
- **Charts**: Recharts
- **PDF Engine**: jsPDF + jsPDF-AutoTable + html2canvas
- **Networking**: Axios

### Backend:
- **Runtime**: Node.js v20+ / TypeScript
- **Framework**: Express.js
- **ORM & Database**: Prisma ORM with SQLite (Development) / PostgreSQL (Production)
- **Authentication**: JWT, bcryptjs, Zod validation
- **Logging**: Morgan & Custom Audit Interceptor

### Database:
- **Schema**: PostgreSQL & SQLite compatible Prisma schema (`database/schema.prisma`)
- **Seed Script**: Multi-employee and 30-day attendance history seeder (`database/seed.ts`)
- **Direct DDL**: Optimized PostgreSQL script (`database/init.sql`)

### Infrastructure:
- **Containerization**: Docker, Docker Compose
- **CI/CD**: GitHub Actions (`.github/workflows/ci-cd.yml`)

---

## ⚡ Quick Start (Local Development)

### 1. Clone & Navigate
```bash
git clone https://github.com/AM-iSMAIL/DAY-FLOW-ODOO.git
cd DAY-FLOW-ODOO
```

### 2. Run Backend Server
```bash
cd backend
npm install
npx prisma db push
npx ts-node prisma/seed.ts
npm run dev
```
*Backend API will run at `http://localhost:5000`*

### 3. Run Frontend Client (New Terminal)
```bash
cd ../frontend
npm install
npm run dev
```
*Frontend App will run at `http://localhost:5173`*

---

## 🐳 Docker Deployment

To launch the full stack with PostgreSQL and Redis:
```bash
docker compose up --build -d
```
Access the application at `http://localhost`.

---

## 📁 Repository Structure

```
dayflow-odoo/
├── .agents/rules/           # Path-scoped architecture & coding rules
├── .github/workflows/       # GitHub Actions CI/CD pipeline
├── docker-compose.yml       # Production Docker multi-container orchestrator
├── MEMORY.md                # Persistent project context & architecture roadmap
├── README.md                # Comprehensive documentation
├── backend/                 # Modular Monolith Backend API
│   ├── src/
│   │   ├── middleware/      # Auth, RBAC, Audit & Error handling middleware
│   │   ├── routes/          # Auth, Employee, Attendance, Leave, Payroll, Analytics, Audit
│   │   ├── prisma.ts        # Prisma client singleton
│   │   └── server.ts        # Express entry point
│   ├── Dockerfile
│   └── tsconfig.json
├── frontend/                # Modern React Web Application
│   ├── src/
│   │   ├── components/      # Navbar, Sidebar, AppLayout, StatCard, Badge, Modal
│   │   ├── context/         # AuthContext & Session management
│   │   ├── pages/           # Login, Register, Dashboards, Attendance, Leaves, Payroll, Reports, Audit
│   │   ├── services/        # Axios API client
│   │   ├── types/           # TypeScript data interfaces
│   │   ├── App.tsx          # App Router & Protected Routes
│   │   ├── index.css        # Tailwind & Glassmorphism Design Tokens
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── vite.config.ts
└── database/                # Relational Database Schema & Migrations
    ├── schema.prisma        # Master Prisma Schema
    ├── seed.ts              # Seed Data Script
    ├── init.sql             # PostgreSQL Production DDL
    └── README.md            # ERD & Schema Documentation
```

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).

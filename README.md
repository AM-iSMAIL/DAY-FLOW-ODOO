<<<<<<< HEAD
# Dayflow — Human Resource Management System (HRMS)
> *Every workday, perfectly aligned.* (প্রতিদিন, aligned.)

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen.svg)]()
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

### Infrastructure:
- **Containerization**: Docker, Docker Compose
- **CI/CD**: GitHub Actions (`.github/workflows/ci-cd.yml`)

---

## ⚡ Quick Start (Local Development)

### 1. Clone & Navigate
```bash
git clone https://github.com/AM-iSMAIL/DAY-FLOW-ODOO.git
cd dayflow-odoo
```

### 2. Run Backend Server
```bash
cd server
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
├── server/                  # Modular Monolith Backend API
│   ├── prisma/              # Prisma schema, migrations & rich seed data
│   ├── src/
│   │   ├── middleware/      # Auth, RBAC, Audit & Error handling middleware
│   │   ├── routes/          # Auth, Employee, Attendance, Leave, Payroll, Analytics, Audit
│   │   ├── prisma.ts        # Prisma client singleton
│   │   └── server.ts        # Express entry point
│   ├── Dockerfile
│   └── tsconfig.json
└── frontend/                # Modern React Web Application
    ├── src/
    │   ├── components/      # Navbar, Sidebar, AppLayout, StatCard, Badge, Modal
    │   ├── context/         # AuthContext & Session management
    │   ├── pages/           # Login, Register, Dashboards, Attendance, Leaves, Payroll, Reports, Audit
    │   ├── services/        # Axios API client
    │   ├── types/           # TypeScript data interfaces
    │   ├── App.tsx          # App Router & Protected Routes
    │   ├── index.css        # Tailwind & Glassmorphism Design Tokens
    │   └── main.tsx
    ├── Dockerfile
    ├── nginx.conf
    └── vite.config.ts
```
=======
# Dayflow HRMS — Professional HR & Workforce Management System

![Architecture](https://img.shields.io/badge/Architecture-Modular%20Monolith-blue)
![Stack](https://img.shields.io/badge/Stack-React%20%7C%20Node.js%20%7C%20Prisma%20%7C%20Tailwind-green)
![Security](https://img.shields.io/badge/Security-Server--side%20RBAC%20%26%20Audit%20Logs-red)
![License](https://img.shields.io/badge/License-MIT-purple)

**Dayflow** is a modern, secure, and scalable Human Resource Management System (HRMS) designed to digitize employee onboarding, attendance tracking, leave workflows, payroll visibility, and administrative HR operations.

---

## 📑 Table of Contents
- [System Architecture](#-system-architecture)
- [Role-Based Access Control (RBAC)](#-role-based-access-control-rbac)
- [Product Features](#-product-features)
- [Data Architecture & Schemas](#-data-architecture--schemas)
- [Security & Compliance](#-security--compliance)
- [Installation & Setup](#-installation--setup)
- [API Specification](#-api-specification)
- [Project Roadmap](#-project-roadmap)

---

## 🏛️ System Architecture

Dayflow is built as a **Modular Monolith** to maximize development velocity, reliability, and security while maintaining low infrastructure complexity.

```
                                  Dayflow Client (Web UI)
              ┌──────────────────────────────┴──────────────────────────────┐
              │                                                             │
      Employee Dashboard                                            Admin/HR Dashboard
  (Attendance, Leave, Profile, Salary)                       (Emp Mgmt, Attendance, Leave, Payroll)
              │                                                             │
              └──────────────────────────────┬──────────────────────────────┘
                                             │  REST / Server Actions
                                             ▼
                                Application Layer (Modular Monolith)
     ┌──────────────────┬──────────────────┬──────────────────┬──────────────────┬──────────────────┐
     │   Auth & RBAC    │  Employee Module │Attendance Module │   Leave Module   │  Payroll Module  │
     └──────────────────┴──────────────────┴──────────────────┴──────────────────┴──────────────────┘
                                             │
                                             ▼
                                      Data Access (ORM)
                       [User, Employee, Attendance, Leave, Payroll, Audit]
```

### Key Architectural Principles
- **Strict Module Boundaries**: Services communicate through explicit APIs and types.
- **Server-Side Authorization**: Permissions are verified on the backend/API layer, never exclusively on the client.
- **Traceable Operations**: Critical modifications (salary, leave approvals, attendance edits) log immutable audit entries.

---

## 🔐 Role-Based Access Control (RBAC)

Dayflow enforces role separation across two primary personas:

| Capability | Employee | Admin / HR |
| :--- | :---: | :---: |
| Sign In / Sign Out & Profile View | ✅ | ✅ |
| Check-in / Check-out Attendance | ✅ (Self) | ✅ (Self & Override) |
| View Personal Attendance Logs | ✅ (Self) | ✅ (All Employees) |
| Submit Leave Request | ✅ (Self) | ✅ (Self & On-behalf) |
| Approve / Reject Leave Requests | ❌ | ✅ (With Comments) |
| View Personal Salary Slips | ✅ (Self) | ✅ (All Employees) |
| Edit Employee Salary Structure | ❌ | ✅ |
| Manage Employee Directory | ❌ | ✅ |
| View HR Analytics & Audit Logs | ❌ | ✅ |

---

## ✨ Product Features

### 1. Employee Portal
- **Dashboard**: Personal summary of attendance percentage, leave balance, recent clock-ins, and pending requests.
- **Attendance**: Real-time clock-in / clock-out with status tracking (`Present`, `Absent`, `Half-day`, `Leave`).
- **Leave Management**: Apply for `Paid`, `Sick`, or `Unpaid` leaves with date pickers, reason inputs, and live approval status (`Pending`, `Approved`, `Rejected`).
- **Payroll Visibility**: Access salary slips, base pay breakdown, and deductions securely.

### 2. Admin / HR Control Center
- **Employee Directory**: Onboard new staff, assign departments, roles, and manage profiles.
- **Attendance Management**: System-wide attendance grid, manual status overrides, and date filtering.
- **Leave Approval Workflow**: Review pending requests, approve or reject with mandatory HR remarks.
- **Payroll Administration**: Configure salary structures, set base pay/allowances, and generate payroll reports.
- **Smart HR Insights**: Real-time metrics (e.g., "12 pending leave requests", "Attendance trend down by 5%").

---

## 📊 Data Architecture & Schemas

Relational schema designed for Prisma ORM / PostgreSQL:

### Core Entities
- **User**: Authentication credentials, password hash, session tokens, global role (`EMPLOYEE` / `ADMIN`).
- **Employee**: Professional details, job title, department, manager link, join date.
- **Attendance**: Date, clock-in timestamp, clock-out timestamp, total hours, status (`PRESENT`, `ABSENT`, `HALF_DAY`, `LEAVE`).
- **LeaveType**: Categories (`PAID`, `SICK`, `UNPAID`) with annual quotas.
- **LeaveRequest**: Start date, end date, leave type, employee ID, status (`PENDING`, `APPROVED`, `REJECTED`), HR remarks, reviewer ID.
- **Payroll**: Pay period, base salary, bonuses, deductions, net pay, status.
- **AuditLog**: Timestamp, actor ID, action name, target entity, metadata.

---

## 🛡️ Security & Compliance
- **Authentication**: JWT / Session cookies with HTTP-only flags.
- **Password Protection**: Argon2 / bcrypt hashing with custom salt rounds.
- **Data Privacy**: Strict tenant & ID verification to prevent unauthorized object reference (IDOR) attacks.
- **Audit Logs**: Every administrative or financial record mutation is logged with timestamp & actor ID.

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js 18+ & npm / pnpm
- PostgreSQL / SQLite

### Quickstart Commands
```bash
# 1. Install Client Dependencies
cd client && npm install

# 2. Install Server Dependencies
cd ../server && npm install

# 3. Initialize Database Schemas & Seed Data
npx prisma migrate dev --name init
npm run seed

# 4. Launch Application
npm run dev
```

---

## 🛣️ Project Roadmap

- [x] **P0 — Baseline & Architecture**: Repository initial setup, RBAC design, detailed documentation.
- [x] **P1 — Core Modules**: Auth middleware, Employee directory, Attendance clock-in/out, Leave workflow.
- [x] **P2 — Payroll & Audit**: Salary structure config, payroll visibility, traceable activity logging.
- [x] **P3 — HR Analytics & Polish**: Smart dashboard insights, PDF payslip generation, responsive design system.

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).


![Architecture](https://img.shields.io/badge/Architecture-Modular%20Monolith-blue)
![Stack](https://img.shields.io/badge/Stack-Next.js%2014%20%7C%20TypeScript%20%7C%20Prisma-green)
![Security](https://img.shields.io/badge/Security-Server--side%20RBAC%20%26%20Audit%20Logs-red)
![License](https://img.shields.io/badge/License-MIT-purple)

**Dayflow** is a modern, secure, and scalable Human Resource Management System (HRMS) designed to digitize employee onboarding, attendance tracking, leave workflows, payroll visibility, and administrative HR operations.

---

## 📑 Table of Contents
- [System Architecture](#-system-architecture)
- [Role-Based Access Control (RBAC)](#-role-based-access-control-rbac)
- [Product Features](#-product-features)
- [Data Architecture & Schemas](#-data-architecture--schemas)
- [Security & Compliance](#-security--compliance)
- [Installation & Setup](#-installation--setup)
- [API Specification](#-api-specification)
- [Project Roadmap](#-project-roadmap)

---

## 🏛️ System Architecture

Dayflow is built as a **Modular Monolith** to maximize development velocity, reliability, and security while maintaining low infrastructure complexity.

```
                                  Dayflow Client (Web UI)
              ┌──────────────────────────────┴──────────────────────────────┐
              │                                                             │
      Employee Dashboard                                            Admin/HR Dashboard
  (Attendance, Leave, Profile, Salary)                       (Emp Mgmt, Attendance, Leave, Payroll)
              │                                                             │
              └──────────────────────────────┬──────────────────────────────┘
                                             │  REST / Server Actions
                                             ▼
                                Application Layer (Modular Monolith)
     ┌──────────────────┬──────────────────┬──────────────────┬──────────────────┬──────────────────┐
     │   Auth & RBAC    │  Employee Module │Attendance Module │   Leave Module   │  Payroll Module  │
     └──────────────────┴──────────────────┴──────────────────┴──────────────────┴──────────────────┘
                                             │
                                             ▼
                                      Data Access (ORM)
                       [User, Employee, Attendance, Leave, Payroll, Audit]
```

### Key Architectural Principles
- **Strict Module Boundaries**: Services communicate through explicit APIs and types.
- **Server-Side Authorization**: Permissions are verified on the backend/API layer, never exclusively on the client.
- **Traceable Operations**: Critical modifications (salary, leave approvals, attendance edits) log immutable audit entries.

---

## 🔐 Role-Based Access Control (RBAC)

Dayflow enforces role separation across two primary personas:

| Capability | Employee | Admin / HR |
| :--- | :---: | :---: |
| Sign In / Sign Out & Profile View | ✅ | ✅ |
| Check-in / Check-out Attendance | ✅ (Self) | ✅ (Self & Override) |
| View Personal Attendance Logs | ✅ (Self) | ✅ (All Employees) |
| Submit Leave Request | ✅ (Self) | ✅ (Self & On-behalf) |
| Approve / Reject Leave Requests | ❌ | ✅ (With Comments) |
| View Personal Salary Slips | ✅ (Self) | ✅ (All Employees) |
| Edit Employee Salary Structure | ❌ | ✅ |
| Manage Employee Directory | ❌ | ✅ |
| View HR Analytics & Audit Logs | ❌ | ✅ |

---

## ✨ Product Features

### 1. Employee Portal
- **Dashboard**: Personal summary of attendance percentage, leave balance, recent clock-ins, and pending requests.
- **Attendance**: Real-time clock-in / clock-out with status tracking (`Present`, `Absent`, `Half-day`, `Leave`).
- **Leave Management**: Apply for `Paid`, `Sick`, or `Unpaid` leaves with date pickers, reason inputs, and live approval status (`Pending`, `Approved`, `Rejected`).
- **Payroll Visibility**: Access salary slips, base pay breakdown, and deductions securely.

### 2. Admin / HR Control Center
- **Employee Directory**: Onboard new staff, assign departments, roles, and manage profiles.
- **Attendance Management**: System-wide attendance grid, manual status overrides, and date filtering.
- **Leave Approval Workflow**: Review pending requests, approve or reject with mandatory HR remarks.
- **Payroll Administration**: Configure salary structures, set base pay/allowances, and generate payroll reports.
- **Smart HR Insights**: Real-time metrics (e.g., "12 pending leave requests", "Attendance trend down by 5%").

---

## 📊 Data Architecture & Schemas

Relational schema designed for Prisma ORM / PostgreSQL:

### Core Entities
- **User**: Authentication credentials, password hash, session tokens, global role (`EMPLOYEE` / `ADMIN`).
- **Employee**: Professional details, job title, department, manager link, join date.
- **Attendance**: Date, clock-in timestamp, clock-out timestamp, total hours, status (`PRESENT`, `ABSENT`, `HALF_DAY`, `LEAVE`).
- **LeaveType**: Categories (`PAID`, `SICK`, `UNPAID`) with annual quotas.
- **LeaveRequest**: Start date, end date, leave type, employee ID, status (`PENDING`, `APPROVED`, `REJECTED`), HR remarks, reviewer ID.
- **Payroll**: Pay period, base salary, bonuses, deductions, net pay, status.
- **AuditLog**: Timestamp, actor ID, action name, target entity, metadata.

---

## 🛡️ Security & Compliance
- **Authentication**: JWT / Session cookies with HTTP-only flags.
- **Password Protection**: Argon2 / bcrypt hashing with custom salt rounds.
- **Data Privacy**: Strict tenant & ID verification to prevent unauthorized object reference (IDOR) attacks.
- **Audit Logs**: Every administrative or financial record mutation is logged with timestamp & actor ID.

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js 18+ & npm / pnpm
- PostgreSQL / SQLite

### Quickstart Commands
```bash
# 1. Install dependencies
npm install

# 2. Configure Environment Variables
cp .env.example .env

# 3. Initialize Database Schemas & Migrations
npx prisma migrate dev --name init

# 4. Seed Initial Admin & Employee Accounts
npm run seed

# 5. Launch Development Server
npm run dev
```

---

## 🛣️ Project Roadmap

- [x] **P0 — Baseline & Architecture**: Repository initial setup, RBAC design, detailed documentation.
- [ ] **P1 — Core Modules**: Project scaffold, Auth middleware, Employee directory, Attendance clock-in/out, Leave workflow.
- [ ] **P2 — Payroll & Audit**: Salary structure config, payroll visibility, traceable activity logging.
- [ ] **P3 — HR Analytics & Polish**: Smart dashboard insights, PDF/CSV report exports, responsive design system.
>>>>>>> 7931e05 (Update README.md with Dayflow HRMS Architecture & Specifications - Contributed by Yeshwanth)

---

## 📄 License
<<<<<<< HEAD
This project is open-source and available under the [MIT License](LICENSE).
=======
Distributed under the MIT License. See `LICENSE` for details.
>>>>>>> 7931e05 (Update README.md with Dayflow HRMS Architecture & Specifications - Contributed by Yeshwanth)

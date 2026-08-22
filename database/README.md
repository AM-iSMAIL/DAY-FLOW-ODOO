# Dayflow HRMS — Database Architecture & Entity Relationships

This directory contains the relational database schema, seed datasets, migration definitions, and PostgreSQL initialization scripts for **Dayflow HRMS**.

---

## 🗄️ Relational Entity-Relationship Diagram (ERD)

```
       ┌────────────────────────┐
       │         USER           │
       ├────────────────────────┤
       │ id (PK)                │
       │ email (Unique)         │
       │ password (Hashed)      │
       │ role (EMPLOYEE/ADMIN)  │
       │ isVerified             │
       └───────────┬────────────┘
                   │ 1:1
                   ▼
       ┌────────────────────────┐
       │    EMPLOYEE_PROFILE    │
       ├────────────────────────┤
       │ id (PK)                │
       │ userId (FK)            │
       │ employeeCode (Unique)  │
       │ firstName, lastName    │
       │ department, title      │
       │ status (ACTIVE)        │
       └───────────┬────────────┘
                   │
    ┌──────────────┼───────────────────────────┬───────────────────────────┐
    │ 1:N          │ 1:N                       │ 1:1                       │ 1:N
    ▼              ▼                           ▼                           ▼
┌──────────────┐ ┌──────────────┐          ┌───────────────────────┐ ┌──────────────┐
│  ATTENDANCE  │ │ LEAVE_REQUEST│          │   SALARY_STRUCTURE    │ │PAYROLL_RECORD│
├──────────────┤ ├──────────────┤          ├───────────────────────┤ ├──────────────┤
│ id (PK)      │ │ id (PK)      │          │ id (PK)               │ │ id (PK)      │
│ employeeId   │ │ employeeId   │          │ employeeId (Unique)   │ │ employeeId   │
│ date         │ │ leaveType    │          │ basicSalary, hra      │ │ month, year  │
│ checkIn/Out  │ │ startDate/End│          │ allowances,deductions │ │ netSalary    │
│ totalHours   │ │ status       │          │ netSalary             │ │ status (PAID)│
│ status       │ │ adminComment │          └───────────────────────┘ └──────────────┘
└──────────────┘ └──────────────┘
```

---

## 📁 Files in this Directory

* [`schema.prisma`](./schema.prisma): Master schema for Prisma ORM. Compatible with both PostgreSQL and SQLite.
* [`seed.ts`](./seed.ts): Comprehensive database seeding script generating realistic workforce records, 30-day attendance history, salary slips, and audit events.
* [`init.sql`](./init.sql): Pure PostgreSQL DDL script with index optimizations for production deployments.

---

## ⚡ Running Migrations & Seeding

```bash
# From the backend directory:
cd ../backend

# Push schema to database
npx prisma db push

# Run seed data script
npx ts-node prisma/seed.ts
```

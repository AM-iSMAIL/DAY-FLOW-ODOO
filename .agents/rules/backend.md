# Backend Guidelines for Dayflow HRMS

## 1. Security & RBAC Enforcement
- NEVER trust client-supplied user IDs or roles. Always extract user identity from verified JWT session middleware.
- Regular employees must only query/mutate their own profile, attendance, leaves, and salary structures.
- All administrative routes (`/api/employees` write, `/api/leaves/review`, `/api/payroll/manage`, `/api/audit-logs`) MUST enforce `requireAdmin` middleware.

## 2. Data Integrity & Transactions
- State transitions affecting multiple entities (such as approving a leave request that also updates daily attendance records and creates an audit log) MUST use database transactions (`prisma.$transaction`).
- Validate all incoming payloads with Zod schemas before running business logic.

## 3. Audit Logging
- Log all mutating administrative actions (leave approval/rejection, profile edits, salary changes, manual attendance overrides) to the `AuditLog` table.

# Frontend Guidelines for Dayflow HRMS

## 1. Iconography Standards
- Use vector-based icons only (`lucide-react`).
- DO NOT use emojis for structural controls, navigation, status indicators, or system icons.

## 2. Performance & State Management
- Use `useMemo` and `useCallback` strategically on filtered lists and complex calculations (e.g., payroll calculations, attendance matrices).
- Maintain responsive layouts across mobile, tablet, and widescreen desktop displays.
- Provide explicit loading spinners, skeleton states, error toasts, and empty state illustrations for every view.

## 3. Design Aesthetics & Consistency
- Adhere to the Dayflow brand palette (deep slate `#0f172a`, indigo `#6366f1`, emerald `#10b981`, amber `#f59e0b`, rose `#f43f5e`).
- Use glassmorphic card containers with subtle borders (`border border-slate-200 dark:border-slate-800`).
- Ensure high contrast and accessibility for data tables and badge statuses.

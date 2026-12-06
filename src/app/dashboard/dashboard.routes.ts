import { isLoggedInGuard } from "@app/guards/is-logged-in.guard";

import type { Route, Routes } from "@angular/router";

const protectedRoute = (
  path: string,
  title: string,
  loadComponent: Route["loadComponent"],
): Route[] => [
  { path, title, canMatch: [isLoggedInGuard], loadComponent },
  {
    path,
    title,
    loadComponent: () => import("@app/core/not-logged/not-logged.component"),
  },
];

export const DASHBOARD_ROUTES: Routes = [
  ...protectedRoute(
    "dashboard",
    "Dashboard",
    () => import("./dashboard/components/dashboard.component"),
  ),
  ...protectedRoute("accounts", "Cuentas", () => import("./accounts/accounts.component")),
  ...protectedRoute("entries", "Ingresos", () => import("./entries/components/entries.component")),
  ...protectedRoute("exits", "Salidas", () => import("./exits/components/exits.component")),
  ...protectedRoute("transfers", "Transferencias", () => import("./transfers/transfers.component")),
  ...protectedRoute(
    "analysis",
    "Análisis",
    () => import("./analysis/components/analysis.component"),
  ),
  ...protectedRoute("savings", "Ahorros", () => import("./goals/components/goals.component")),
  ...protectedRoute(
    "reminders",
    "Recordatorios",
    () => import("./reminders/components/reminder.component"),
  ),
  ...protectedRoute(
    "credit-cards",
    "Tarjetas de crédito",
    () => import("./credit-cards/credit-cards.component"),
  ),
  ...protectedRoute(
    "debit-cards",
    "Tarjetas de débito",
    () => import("./debit-cards/debit-cards.component"),
  ),
  ...protectedRoute("loans", "Préstamos", () => import("./loans/loans.component")),
  ...protectedRoute("settings", "Ajustes", () => import("./settings/settings.component")),
];

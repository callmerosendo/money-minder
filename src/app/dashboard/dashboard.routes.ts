import type { Routes } from "@angular/router";

export const DASHBOARD_ROUTES: Routes = [
  {
    path: "dashboard",
    title: "Dashboard",
    loadComponent: () => import("./dashboard/components/dashboard.component"),
  },
  {
    path: "accounts",
    title: "Cuentas",
    loadComponent: () => import("./accounts/accounts.component"),
  },
  {
    path: "entries",
    title: "Ingresos",
    loadComponent: () => import("./entries/components/entries.component"),
  },
  {
    path: "exits",
    title: "Salidas",
    loadComponent: () => import("./exits/components/exits.component"),
  },
  {
    path: "transfers",
    title: "Transferencias",
    loadComponent: () => import("./transfers/transfers.component"),
  },
  {
    path: "analysis",
    title: "Análisis",
    loadComponent: () => import("./analysis/components/analysis.component"),
  },
  {
    path: "savings",
    title: "Ahorros",
    loadComponent: () => import("./goals/components/goals.component"),
  },
  {
    path: "reminders",
    title: "Recordatorios",
    loadComponent: () => import("./reminders/components/reminder.component"),
  },
  {
    path: "credit-cards",
    title: "Tarjetas de crédito",
    loadComponent: () => import("./credit-cards/credit-cards.component"),
  },
  {
    path: "debit-cards",
    title: "Tarjetas de débito",
    loadComponent: () => import("./debit-cards/debit-cards.component"),
  },
  {
    path: "loans",
    title: "Préstamos",
    loadComponent: () => import("./loans/loans.component"),
  },
  {
    path: "settings",
    title: "Ajustes",
    loadComponent: () => import("./settings/settings.component"),
  },
];

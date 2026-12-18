import type { Routes } from "@angular/router";

import DashboardGuard from "./guards/dashboard.guard";
import { HomeComponent } from "./home";
import { MainComponent } from "./layouts/Main.component";

export const routes: Routes = [
  {
    path: "",
    component: MainComponent,
    children: [
      { path: "", pathMatch: "full", component: HomeComponent },
      {
        path: "login",
        title: "Inicio de Sesión",
        loadComponent: () => import("./login/components/login.component"),
      },
    ],
  },
  {
    path: "",
    canActivateChild: [DashboardGuard],
    loadComponent: () => import("./layouts/Dashboard.component"),
    loadChildren: () => import("./dashboard/dashboard.routes").then((m) => m.DASHBOARD_ROUTES),
  },
];

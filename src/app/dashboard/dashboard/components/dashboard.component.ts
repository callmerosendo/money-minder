import { Component } from "@angular/core";

import { CashFlowComponent } from "./cash-flow";
import { FinancialSummaryComponent } from "./financial-summary";
import { GoalComponent } from "./goals";
import { MainCategoriesComponent } from "./main-categories";
import { QuoteComponent } from "./quote";
import { RecentTransactionsComponent } from "./recent-transactions";
import { RemindersComponent } from "./reminders";

@Component({
  selector: "app-dashboard",
  templateUrl: "./dashboard.component.html",
  imports: [
    RecentTransactionsComponent,
    CashFlowComponent,
    FinancialSummaryComponent,
    MainCategoriesComponent,
    GoalComponent,
    RemindersComponent,
    QuoteComponent,
  ],
})
export default class DashboardComponent {}

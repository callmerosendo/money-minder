import { CurrencyPipe, DatePipe } from "@angular/common";
import { Component, inject } from "@angular/core";

import { TransactionsStore } from "@app/store/transactions.store";

@Component({
  selector: "app-recent-transactions",
  templateUrl: "./rc.component.html",
  imports: [DatePipe, CurrencyPipe],
})
export class RecentTransactionsComponent {
  readonly store = inject(TransactionsStore);
  recentTransactions = this.store.recentTransactions;
}

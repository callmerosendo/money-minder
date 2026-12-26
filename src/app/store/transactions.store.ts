import { InjectionToken, inject } from "@angular/core";
import { patchState, signalStore, withHooks, withMethods, withState } from "@ngrx/signals";
import { firstValueFrom } from "rxjs";

import type { SpecialsRecentTransactionItem, Transaction } from "@app/models/API_RESPONSES.model";
import { ApiCallsService } from "@app/services/api-calls.service";
import { isBrowserPlatform } from "@app/utils/platform";
import { latestTransactions, MAX_TRANSACTIONS } from "@app/utils/transactions";

type TransactionState = {
  transactions: Transaction[];
  recentTransactions: SpecialsRecentTransactionItem[];
  loading: boolean;
  error: string | null;
};

const initialState: TransactionState = {
  transactions: [],
  recentTransactions: [],
  loading: false,
  error: null,
};

export const TRANSACTION_STATE = new InjectionToken<TransactionState>("TransactionState", {
  factory: () => initialState,
});

export const TransactionsStore = signalStore(
  { providedIn: "root" },
  withState(() => inject(TRANSACTION_STATE)),
  withMethods((store, api = inject(ApiCallsService)) => ({
    clearTransactions: () => patchState(store, initialState),

    /** Reloads the dashboard lists after a ledger mutation. */
    async updateTransactions(): Promise<void> {
      patchState(store, { loading: true, error: null });

      const [recent, entries, exits] = await Promise.allSettled([
        firstValueFrom(api.getRecentTransactions()),
        firstValueFrom(api.getLastEntries()),
        firstValueFrom(api.getLastExits()),
      ]);

      if (recent.status === "fulfilled") {
        patchState(store, { recentTransactions: recent.value });
      }
      if (entries.status === "fulfilled" && exits.status === "fulfilled") {
        patchState(store, {
          transactions: latestTransactions(entries.value, exits.value, MAX_TRANSACTIONS),
        });
      }

      const failed = [recent, entries, exits].filter((r) => r.status === "rejected");
      failed.forEach((r) => console.error("Error fetching transactions:", r.reason));
      patchState(store, { loading: false, error: failed.length ? "load_failed" : null });
    },
  })),
  withHooks({
    onInit(store) {
      if (isBrowserPlatform()) void store.updateTransactions();
    },
  }),
);

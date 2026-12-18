import { InjectionToken, inject } from "@angular/core";
import { patchState, signalStore, withHooks, withMethods, withState } from "@ngrx/signals";
import { firstValueFrom } from "rxjs";

import type { SpecialsFinancialSummaryYearly } from "@app/models/API_RESPONSES.model";
import { ApiCallsService } from "@app/services/api-calls.service";
import { isBrowserPlatform } from "@app/utils/platform";

type FinancialSummaryState = {
  financialSummary: SpecialsFinancialSummaryYearly | null;
  loading: boolean;
  error: string | null;
};

const initialState: FinancialSummaryState = {
  financialSummary: null,
  loading: false,
  error: null,
};

export const FINANCIAL_SUMMARY_STATE = new InjectionToken<FinancialSummaryState>(
  "FinancialSummaryState",
  {
    factory: () => initialState,
  },
);

export const FinancialSummaryStore = signalStore(
  { providedIn: "root" },
  withState(() => inject(FINANCIAL_SUMMARY_STATE)),
  withMethods((store, api = inject(ApiCallsService)) => ({
    clearFinancialSummary: () => patchState(store, { financialSummary: null, error: null }),

    async updateFinancialSummary(): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        const financialSummary = await firstValueFrom(api.getFinancialSummary());
        patchState(store, { financialSummary: financialSummary ?? null, loading: false });
      } catch (e) {
        console.error("Error fetching financial summary:", e);
        patchState(store, {
          financialSummary: null,
          loading: false,
          error: "load_failed",
        });
      }
    },
  })),
  withHooks({
    onInit(store) {
      if (isBrowserPlatform()) void store.updateFinancialSummary();
    },
  }),
);

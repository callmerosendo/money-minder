import { InjectionToken, inject } from "@angular/core";
import { LegacyCashFlowItem } from "@app/models/API_RESPONSES.model";
import { ApiCallsService } from "@app/services/api-calls.service";
import { isBrowserPlatform } from "@app/utils/platform";
import { patchState, signalStore, withHooks, withMethods, withState } from "@ngrx/signals";
import { firstValueFrom } from "rxjs";

type CashFlowState = {
  cashFlow: LegacyCashFlowItem[];
  loading: boolean;
  error: string | null;
};

const initialState: CashFlowState = { cashFlow: [], loading: false, error: null };

export const CASH_FLOW_STATE = new InjectionToken<CashFlowState>("CashFlowState", {
  factory: () => initialState,
});

export const CashFlowStore = signalStore(
  { providedIn: "root" },
  withState(() => inject(CASH_FLOW_STATE)),
  withMethods((store, api = inject(ApiCallsService)) => ({
    clearCashFlow: () => patchState(store, { cashFlow: [], error: null }),

    async updateCashFlow(): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        const cashFlow = await firstValueFrom(api.getCashFlow());
        patchState(store, { cashFlow, loading: false });
      } catch (e) {
        console.error("Error fetching cash flow:", e);
        patchState(store, { cashFlow: [], loading: false, error: "load_failed" });
      }
    },
  })),
  withHooks({
    async onInit(store) {
      if (isBrowserPlatform()) void store.updateCashFlow();
    },
  }),
);

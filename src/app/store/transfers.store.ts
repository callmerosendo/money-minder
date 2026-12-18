import { InjectionToken, computed, inject } from "@angular/core";
import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from "@ngrx/signals";
import { firstValueFrom } from "rxjs";

import type { Transfer } from "@app/models/api.model";
import { ApiCallsService } from "@app/services/api-calls.service";
import { isBrowserPlatform } from "@app/utils/platform";
import { PAGE_SIZE } from "@app/utils/transfers";

type TransfersState = {
  transfers: Transfer[];
  page: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
};

const initialState: TransfersState = {
  transfers: [],
  page: 1,
  totalPages: 1,
  loading: false,
  error: null,
};

export const TRANSFERS_STATE = new InjectionToken<TransfersState>("TransfersState", {
  factory: () => initialState,
});

export const TransfersStore = signalStore(
  { providedIn: "root" },
  withState(() => inject(TRANSFERS_STATE)),
  withComputed(({ page, totalPages }) => ({
    hasPrevious: computed(() => page() > 1),
    hasNext: computed(() => page() < totalPages()),
  })),
  withMethods((store, api = inject(ApiCallsService)) => {
    let lastRequest = 0;

    const loadPage = async (page = 1): Promise<void> => {
      const request = ++lastRequest;
      patchState(store, { loading: true, error: null });
      try {
        const result = await firstValueFrom(api.getTransfers(page, PAGE_SIZE));
        if (request !== lastRequest) return;
        patchState(store, {
          transfers: result.items,
          page: result.page,
          totalPages: Math.max(1, result.totalPages),
          loading: false,
        });
      } catch (e) {
        if (request !== lastRequest) return;
        console.error("Error fetching transfers:", e);
        patchState(store, { loading: false, error: "load_failed" });
      }
    };

    return {
      clearTransfers: () => patchState(store, initialState),
      loadPage,
      updateTransfers: () => loadPage(store.page()),
    };
  }),
  withHooks({
    onInit(store) {
      if (isBrowserPlatform()) void store.loadPage(1);
    },
  }),
);

import { InjectionToken, computed, inject } from "@angular/core";
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withProps,
  withState,
} from "@ngrx/signals";

import { specialsControllerGetCashFlowResource } from "@app/api/generated/specials/specials.service";
import { isBrowserPlatform } from "@app/utils/platform";

type CashFlowState = { year: number };

export const CASH_FLOW_STATE = new InjectionToken<CashFlowState>("CashFlowState", {
  factory: () => ({ year: new Date().getFullYear() }),
});

export const CashFlowStore = signalStore(
  { providedIn: "root" },
  withState(() => inject(CASH_FLOW_STATE)),
  withProps(({ year }) => ({
    _resource: isBrowserPlatform() ? specialsControllerGetCashFlowResource(year) : null,
  })),
  withComputed(({ _resource }) => ({
    cashFlow: computed(() => (_resource?.hasValue() ? _resource.value() : [])),
    error: computed(() => Boolean(_resource?.error())),
  })),
  withMethods((store) => ({
    setYear: (year: number) => patchState(store, { year }),
    reloadCashFlow: () => store._resource?.reload(),
  })),
);

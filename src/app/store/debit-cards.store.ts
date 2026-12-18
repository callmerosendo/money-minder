import { InjectionToken, computed, inject } from "@angular/core";
import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from "@ngrx/signals";
import {
  prependEntity,
  removeAllEntities,
  removeEntity,
  setAllEntities,
  updateEntity,
  withEntities,
} from "@ngrx/signals/entities";
import { firstValueFrom } from "rxjs";

import type {
  CreateDebitCardPayload,
  UpdateDebitCardPayload,
} from "@app/models/API_REQUESTS.model";
import type { DebitCard } from "@app/models/API_RESPONSES.model";
import { ApiCallsService } from "@app/services/api-calls.service";
import { FormSubmitService } from "@app/services/form-submit.service";
import { isBrowserPlatform } from "@app/utils/platform";

type DebitCardsState = {
  loading: boolean;
  error: string | null;
  saving: boolean;
};

const initialState: DebitCardsState = {
  loading: false,
  error: null,
  saving: false,
};

export const DEBIT_CARDS_STATE = new InjectionToken<DebitCardsState>("DebitCardsState", {
  factory: () => initialState,
});

export const DebitCardsStore = signalStore(
  { providedIn: "root" },
  withState(() => inject(DEBIT_CARDS_STATE)),
  withEntities<DebitCard>(),
  withComputed(({ entities }) => ({ debitCards: computed(() => entities()) })),
  withMethods((store, api = inject(ApiCallsService), formSubmit = inject(FormSubmitService)) => ({
    clearDebitCards: () => patchState(store, removeAllEntities(), { error: null }),

    async createDebitCard(payload: CreateDebitCardPayload): Promise<DebitCard> {
      patchState(store, { saving: true });
      try {
        const debitCard = await firstValueFrom(formSubmit.debitCardSubmit(payload));
        patchState(store, prependEntity(debitCard));
        return debitCard;
      } finally {
        patchState(store, { saving: false });
      }
    },

    async updateDebitCard(id: string, payload: UpdateDebitCardPayload): Promise<void> {
      patchState(store, { loading: true });
      try {
        const debitCard = await firstValueFrom(formSubmit.updateDebitCard(id, payload));
        patchState(store, updateEntity({ id: debitCard.id, changes: debitCard }));
      } finally {
        patchState(store, { loading: false });
      }
    },

    async removeDebitCard(id: string): Promise<void> {
      await firstValueFrom(formSubmit.deleteDebitCard(id));
      patchState(store, removeEntity(id));
    },

    async updateDebitCards(): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        const debitCards = await firstValueFrom(api.getDebitCards(undefined, 1, 100));
        patchState(store, setAllEntities(debitCards.items), { loading: false });
      } catch (e) {
        console.error("Error fetching debit cards:", e);
        patchState(store, { loading: false, error: "load_failed" });
      }
    },
  })),
  withHooks({
    onInit(store) {
      if (isBrowserPlatform()) void store.updateDebitCards();
    },
  }),
);

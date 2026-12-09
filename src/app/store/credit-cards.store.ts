import { computed, inject, InjectionToken } from "@angular/core";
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
  withEntities,
} from "@ngrx/signals/entities";
import { firstValueFrom } from "rxjs";

import type { CreateCreditCardPayload } from "@app/models/API_REQUESTS.model";
import type {
  CreditCardAccount,
  CreditCardPurchasesSummary,
  Transaction,
} from "@app/models/API_RESPONSES.model";
import { ApiCallsService } from "@app/services/api-calls.service";
import { FormSubmitService } from "@app/services/form-submit.service";
import { isBrowserPlatform } from "@app/utils/platform";

type CreditCardsState = {
  purchases: CreditCardPurchasesSummary[];
  cardTransactions: Transaction[];
  loading: boolean;
  error: string | null;
  saving: boolean;
};

const initialState: CreditCardsState = {
  purchases: [],
  cardTransactions: [],
  loading: false,
  error: null,
  saving: false,
};

export const CREDIT_CARDS_STATE = new InjectionToken<CreditCardsState>("CreditCardsState", {
  factory: () => initialState,
});

export const CreditCardsStore = signalStore(
  { providedIn: "root" },
  withState(() => inject(CREDIT_CARDS_STATE)),
  withEntities<CreditCardAccount>(),
  withComputed(({ entities }) => ({ creditCards: computed(() => entities()) })),
  withMethods((store, api = inject(ApiCallsService), formSubmit = inject(FormSubmitService)) => ({
    clearCreditCards: () =>
      patchState(store, removeAllEntities(), {
        purchases: [],
        cardTransactions: [],
        error: null,
      }),

    async createCreditCard(payload: CreateCreditCardPayload): Promise<CreditCardAccount> {
      patchState(store, { saving: true });
      try {
        const creditCard = await firstValueFrom(formSubmit.creditCardSubmit(payload));
        patchState(store, prependEntity(creditCard));
        return creditCard;
      } finally {
        patchState(store, { saving: false });
      }
    },

    async removeCreditCard(id: string): Promise<void> {
      await firstValueFrom(formSubmit.deleteCreditCard(id));
      patchState(store, removeEntity(id));
    },

    /** Loads cards, purchases and card transactions in parallel. */
    async updateCreditCards(): Promise<void> {
      patchState(store, { loading: true, error: null });
      const [cards, purchases, cardTransactions] = await Promise.allSettled([
        firstValueFrom(api.getCreditCards()),
        firstValueFrom(api.getPurchases()),
        firstValueFrom(api.getAllCardTransactions()),
      ]);

      if (cards.status === "fulfilled") {
        patchState(store, setAllEntities(cards.value));
      }
      if (purchases.status === "fulfilled") {
        patchState(store, { purchases: purchases.value });
      }
      if (cardTransactions.status === "fulfilled") {
        patchState(store, { cardTransactions: cardTransactions.value });
      }

      const failed = [cards, purchases, cardTransactions].filter((r) => r.status === "rejected");
      failed.forEach((r) => console.error("Error fetching credit cards data:", r.reason));

      patchState(store, {
        loading: false,
        error: failed.length ? "load_failed" : null,
      });
    },
  })),
  withHooks({
    onInit(store) {
      if (isBrowserPlatform()) void store.updateCreditCards();
    },
  }),
);

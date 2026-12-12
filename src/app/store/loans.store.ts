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
  setAllEntities,
  updateEntity,
  withEntities,
} from "@ngrx/signals/entities";
import { firstValueFrom } from "rxjs";

import type {
  CreateLoanPayload,
  CreateLoanPaymentPayload,
  UpdateLoanPaymentPayload,
} from "@app/models/API_REQUESTS.model";
import type { LoanListItem } from "@app/models/API_RESPONSES.model";
import { ApiCallsService } from "@app/services/api-calls.service";
import { FormSubmitService } from "@app/services/form-submit.service";
import { isBrowserPlatform } from "@app/utils/platform";

import {
  addPaymentToHistory,
  replacePaymentInHistory,
  toLoanListItem,
  toPaymentHistoryItem,
} from "./loans.utils";

type LoansState = {
  loading: boolean;
  error: string | null;
  saving: boolean;
};

const initialState: LoansState = {
  loading: false,
  error: null,
  saving: false,
};

const LOANS_STATE = new InjectionToken<LoansState>("LoansState", {
  factory: () => initialState,
});

export const LoansStore = signalStore(
  { providedIn: "root" },
  withState(() => inject(LOANS_STATE)),
  withEntities<LoanListItem>(),
  withComputed(({ entities }) => ({ loans: computed(() => entities()) })),
  withMethods((store, api = inject(ApiCallsService), formSubmit = inject(FormSubmitService)) => ({
    clearLoans: () => patchState(store, removeAllEntities(), { error: null }),

    async updateLoans(): Promise<void> {
      patchState(store, { loading: true });
      try {
        const loans = await firstValueFrom(api.getLoans());
        patchState(store, setAllEntities(loans), { loading: false });
      } catch (e) {
        console.error("Error fetching loans:", e);
        patchState(store, removeAllEntities(), { loading: false, error: "load_failed" });
      }
    },

    async createLoan(payload: CreateLoanPayload): Promise<LoanListItem> {
      patchState(store, { saving: true });
      try {
        const record = await firstValueFrom(formSubmit.addLoan(payload));
        const loan = toLoanListItem(record);
        patchState(store, prependEntity(loan));
        return loan;
      } finally {
        patchState(store, { saving: false });
      }
    },

    async updatePayment(
      id: string,
      paymentId: string,
      payload: UpdateLoanPaymentPayload,
    ): Promise<void> {
      const record = await firstValueFrom(formSubmit.editPayment(id, paymentId, payload));
      const payment = toPaymentHistoryItem(record);

      patchState(
        store,
        updateEntity({
          id,
          changes: (loan) => {
            const original = loan.lastFivePayments.find((p) => p.id === paymentId);
            if (!original) return {};

            const totalPaid =
              Math.round((loan.totalPaid - original.amount + payment.amount) * 100) / 100;
            return {
              totalPaid,
              remaining: Math.max(0, loan.principal - totalPaid),
              lastFivePayments: replacePaymentInHistory(loan.lastFivePayments, payment),
            };
          },
        }),
      );
    },

    async addPayment(id: string, payload: CreateLoanPaymentPayload): Promise<void> {
      const record = await firstValueFrom(formSubmit.addPayment(id, payload));
      const payment = toPaymentHistoryItem(record);

      patchState(
        store,
        updateEntity({
          id,
          changes: (loan) => {
            const totalPaid = loan.totalPaid + payment.amount;
            return {
              totalPaid,
              remaining: Math.max(0, loan.principal - totalPaid),
              lastFivePayments: addPaymentToHistory(loan.lastFivePayments, payment),
            };
          },
        }),
      );
    },
  })),
  withHooks({
    onInit(store) {
      if (isBrowserPlatform()) void store.updateLoans();
    },
  }),
);

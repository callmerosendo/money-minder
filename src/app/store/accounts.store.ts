import { InjectionToken, computed, inject } from "@angular/core";
import type { CreateAccountPayload, UpdateAccountPayload } from "@app/models/API_REQUESTS.model";
import type { Account } from "@app/models/API_RESPONSES.model";
import { FormSubmitService } from "@app/services/form-submit.service";
import { ApiCallsService } from "@app/services/api-calls.service";
import { isBrowserPlatform } from "@app/utils/platform";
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

type AccountsState = { loading: boolean; error: string | null; saving: boolean };

const initialState: AccountsState = { loading: false, error: null, saving: false };

export const ACCOUNTS_STATE = new InjectionToken<AccountsState>("AccountsState", {
  factory: () => initialState,
});

export const AccountsStore = signalStore(
  { providedIn: "root" },
  withState(() => inject(ACCOUNTS_STATE)),
  withEntities<Account>(),
  withComputed(({ entities }) => ({ accounts: computed(() => entities()) })),
  withMethods((store, api = inject(ApiCallsService), formSubmit = inject(FormSubmitService)) => ({
    clearAccounts: () => patchState(store, removeAllEntities(), { error: null }),

    async createAccount(payload: CreateAccountPayload): Promise<Account> {
      patchState(store, { saving: true });
      try {
        const account = await firstValueFrom(formSubmit.accountSubmit(payload));
        patchState(store, prependEntity(account));
        return account;
      } finally {
        patchState(store, { saving: false });
      }
    },

    /** Archives an account from the active list. */
    async archiveAccount(id: string): Promise<void> {
      await firstValueFrom(formSubmit.archiveAccount(id));
      patchState(store, removeEntity(id));
    },

    async updateAccount(id: string, payload: UpdateAccountPayload): Promise<void> {
      patchState(store, { loading: true });
      try {
        const account = await firstValueFrom(formSubmit.updateAccount(id, payload));
        patchState(store, updateEntity({ id: account.id, changes: account }));
      } finally {
        patchState(store, { loading: false });
      }
    },

    /**
     * Reloads accounts from the API. Called after a mutation so balances stay
     * server-calculated.
     */
    async updateAccounts(): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        const accounts = await firstValueFrom(api.getAccounts());
        patchState(store, setAllEntities(accounts), { loading: false });
      } catch (e) {
        console.error("Error fetching accounts:", e);
        patchState(store, removeAllEntities(), { loading: false, error: "load_failed" });
      }
    },
  })),
  withHooks({
    onInit(store) {
      if (isBrowserPlatform()) void store.updateAccounts();
    },
  }),
);

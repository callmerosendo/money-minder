import { InjectionToken, computed, inject } from "@angular/core";
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withProps,
  withState,
} from "@ngrx/signals";
import { firstValueFrom } from "rxjs";

import {
  accountsControllerGetAccountsResource,
  AccountsService,
} from "@app/api/generated/accounts/accounts.service";
import type { AccountResponseDto } from "@app/api/generated/models/accountResponseDto";
import type { CreateAccountDto } from "@app/api/generated/models/createAccountDto";
import type { UpdateAccountDto } from "@app/api/generated/models/updateAccountDto";
import { isBrowserPlatform } from "@app/utils/platform";

type AccountsState = { saving: boolean };

const initialState: AccountsState = { saving: false };

export const ACCOUNTS_STATE = new InjectionToken<AccountsState>("AccountsState", {
  factory: () => initialState,
});

export const AccountsStore = signalStore(
  { providedIn: "root" },
  withState(() => inject(ACCOUNTS_STATE)),
  withProps(() => ({
    _resource: isBrowserPlatform() ? accountsControllerGetAccountsResource() : null,
  })),
  withComputed(({ _resource }) => ({
    accounts: computed(() => (_resource?.hasValue() ? _resource.value() : [])),
    error: computed(() => Boolean(_resource?.error())),
  })),
  withMethods((store, api = inject(AccountsService)) => ({
    clearAccounts: () => store._resource?.set([]),
    reloadAccounts: () => store._resource?.reload(),

    async createAccount(payload: CreateAccountDto): Promise<AccountResponseDto> {
      patchState(store, { saving: true });
      try {
        const account = await firstValueFrom(api.accountsControllerCreateAccount(payload));
        store._resource?.update((list) => [...(list ?? []), account]);
        return account;
      } finally {
        patchState(store, { saving: false });
      }
    },

    /** Archives an account from the active list. */
    async archiveAccount(id: string): Promise<void> {
      await firstValueFrom(api.accountsControllerArchiveAccount(id));
      store._resource?.update((list) => list?.filter((a) => a.id !== id));
    },

    async updateAccount(id: string, payload: UpdateAccountDto): Promise<void> {
      patchState(store, { saving: true });
      try {
        const account = await firstValueFrom(api.accountsControllerUpdateAccount(id, payload));
        store._resource?.update((list) => list?.map((a) => (a.id === id ? account : a)));
      } finally {
        patchState(store, { saving: false });
      }
    },
  })),
);

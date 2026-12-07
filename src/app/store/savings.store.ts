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
  updateEntity,
  withEntities,
} from "@ngrx/signals/entities";
import { firstValueFrom } from "rxjs";

import type { CreateSavingPayload, UpdateSavingPayload } from "@app/models/API_REQUESTS.model";
import type { Saving } from "@app/models/API_RESPONSES.model";
import { ApiCallsService } from "@app/services/api-calls.service";
import { FormSubmitService } from "@app/services/form-submit.service";
import { isBrowserPlatform } from "@app/utils/platform";

type SavingsState = { loading: boolean; error: string | null; saving: boolean };

const initialState: SavingsState = { loading: false, error: null, saving: false };

export const SAVINGS_STATE = new InjectionToken<SavingsState>("SavingsState", {
  factory: () => initialState,
});

export const SavingsStore = signalStore(
  { providedIn: "root" },
  withState(() => inject(SAVINGS_STATE)),
  withEntities<Saving>(),
  withComputed(({ entities }) => ({ savings: computed(() => entities()) })),
  withMethods((store, api = inject(ApiCallsService), formSubmit = inject(FormSubmitService)) => ({
    clearSavings: () => patchState(store, removeAllEntities(), { error: null }),

    async createSaving(payload: CreateSavingPayload): Promise<Saving> {
      patchState(store, { saving: true });
      try {
        const saving = await firstValueFrom(formSubmit.savingSubmit(payload));
        patchState(store, prependEntity(saving));
        return saving;
      } finally {
        patchState(store, { saving: false });
      }
    },

    async removeSaving(id: string): Promise<void> {
      await firstValueFrom(formSubmit.deleteSaving(id));
      patchState(store, removeEntity(id));
    },

    async updateSaving(id: string, payload: UpdateSavingPayload): Promise<void> {
      patchState(store, { loading: true });
      try {
        const saving = await firstValueFrom(formSubmit.editSaving(id, payload));
        patchState(store, updateEntity({ id: saving.id, changes: saving }));
      } finally {
        patchState(store, { loading: false });
      }
    },

    async updateSavings(): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        const savings = await firstValueFrom(api.getSavings());
        patchState(store, setAllEntities(savings), { loading: false });
      } catch (e) {
        console.error("Error fetching savings:", e);
        patchState(store, removeAllEntities(), { loading: false, error: "load_failed" });
      }
    },
  })),
  withHooks({
    onInit(store) {
      if (isBrowserPlatform()) void store.updateSavings();
    },
  }),
);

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

import type { CreateReminderPayload, UpdateReminderPayload } from "@app/models/API_REQUESTS.model";
import type { Reminder } from "@app/models/API_RESPONSES.model";
import { ApiCallsService } from "@app/services/api-calls.service";
import { FormSubmitService } from "@app/services/form-submit.service";
import { isBrowserPlatform } from "@app/utils/platform";

type RemindersState = { loading: boolean; error: string | null; saving: boolean };

const initialState: RemindersState = {
  loading: false,
  error: null,
  saving: false,
};

export const REMINDERS_STATE = new InjectionToken<RemindersState>("RemindersState", {
  factory: () => initialState,
});

export const RemindersStore = signalStore(
  { providedIn: "root" },
  withState(() => inject(REMINDERS_STATE)),
  withEntities<Reminder>(),
  withComputed(({ entities }) => ({
    reminders: computed(() => [...entities()].sort((a, b) => a.due_at.localeCompare(b.due_at))),
  })),
  withMethods((store, api = inject(ApiCallsService), formSubmit = inject(FormSubmitService)) => ({
    clearReminders: () => patchState(store, removeAllEntities(), { error: null }),

    async createReminder(payload: CreateReminderPayload): Promise<Reminder> {
      patchState(store, { saving: true });
      try {
        const reminder = await firstValueFrom(formSubmit.reminderSubmit(payload));
        patchState(store, prependEntity(reminder));
        return reminder;
      } finally {
        patchState(store, { saving: false });
      }
    },

    async updateReminder(id: string, payload: UpdateReminderPayload): Promise<void> {
      patchState(store, { saving: true });
      try {
        const reminder = await firstValueFrom(formSubmit.editReminder(id, payload));
        patchState(store, updateEntity({ id: reminder.id, changes: reminder }));
      } finally {
        patchState(store, { saving: false });
      }
    },

    async removeReminder(id: string): Promise<void> {
      await firstValueFrom(formSubmit.deleteReminder(id));
      patchState(store, removeEntity(id));
    },

    async updateReminders(): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        const reminders = await firstValueFrom(api.getReminders());
        patchState(store, setAllEntities(reminders), { loading: false });
      } catch (e) {
        console.error("Error fetching reminders:", e);
        patchState(store, removeAllEntities(), { loading: false, error: "load_failed" });
      }
    },
  })),
  withHooks({
    onInit(store) {
      if (isBrowserPlatform()) void store.updateReminders();
    },
  }),
);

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
  addEntity,
  removeAllEntities,
  removeEntity,
  setAllEntities,
  updateEntity,
  withEntities,
} from "@ngrx/signals/entities";
import { firstValueFrom } from "rxjs";

import type { CreateCategoryPayload, UpdateCategoryPayload } from "@app/models/API_REQUESTS.model";
import type { Category } from "@app/models/API_RESPONSES.model";
import { ApiCallsService } from "@app/services/api-calls.service";
import { FormSubmitService } from "@app/services/form-submit.service";
import { extractApiErrorMessage } from "@app/utils/api-error";
import { isBrowserPlatform } from "@app/utils/platform";
import {
  DEFAULT_CATEGORY_GROUPS,
  defaultCategoriesByGroup,
  sortCategories,
} from "@app/utils/transaction-categories";

type TransactionCategoriesState = {
  loading: boolean;
  saving: boolean;
  seeding: boolean;
  error: string | null;
};

const initialState: TransactionCategoriesState = {
  loading: false,
  saving: false,
  seeding: false,
  error: null,
};

export const TRANSACTION_CATEGORIES_STATE = new InjectionToken<TransactionCategoriesState>(
  "TransactionCategoriesState",
  { factory: () => initialState },
);

export const TransactionCategoriesStore = signalStore(
  { providedIn: "root" },
  withState(() => inject(TRANSACTION_CATEGORIES_STATE)),
  withEntities<Category>(),
  withComputed(({ entities }) => ({
    categories: computed(() => sortCategories(entities())),
  })),
  withMethods((store, api = inject(ApiCallsService), formSubmit = inject(FormSubmitService)) => ({
    clearCategories: () => patchState(store, removeAllEntities(), {}),

    async loadCategories(): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        const categories = await firstValueFrom(api.getCategories());
        patchState(store, setAllEntities(categories), { loading: false });
      } catch (e) {
        console.error("Error fetching transaction categories:", e);
        patchState(store, {
          loading: false,
          error: extractApiErrorMessage(e, "No se pudieron obtener las categorías."),
        });
      }
    },

    async createCategory(payload: CreateCategoryPayload): Promise<Category> {
      patchState(store, { saving: true });
      try {
        const category = await firstValueFrom(formSubmit.createCategory(payload));
        patchState(store, addEntity(category));
        return category;
      } finally {
        patchState(store, { saving: false });
      }
    },

    async updateCategory(id: string, payload: UpdateCategoryPayload): Promise<Category> {
      patchState(store, { saving: true });
      try {
        const category = await firstValueFrom(formSubmit.updateCategory(id, payload));
        patchState(store, updateEntity({ id, changes: category }));
        return category;
      } finally {
        patchState(store, { saving: false });
      }
    },

    async deleteCategory(id: string): Promise<void> {
      await firstValueFrom(formSubmit.deleteCategory(id));
      patchState(store, removeEntity(id));
    },

    async seedDefaultCategories(): Promise<number> {
      patchState(store, { seeding: true, error: null });
      let created = 0;
      try {
        patchState(store, setAllEntities(await firstValueFrom(api.getCategories())));

        for (const { group, type } of DEFAULT_CATEGORY_GROUPS) {
          for (const rawName of defaultCategoriesByGroup[group] ?? []) {
            const name = rawName.trim();
            if (!name) continue;

            const exists = store
              .entities()
              .some((c) => c.type === type && c.name.trim().toLowerCase() === name.toLowerCase());
            if (exists) continue;

            patchState(
              store,
              addEntity(await firstValueFrom(formSubmit.createCategory({ name, type }))),
            );
            created++;
          }
        }
      } catch (e) {
        console.error("Error seeding default categories:", e);
        patchState(store, {
          error: extractApiErrorMessage(
            e,
            "No se pudieron importar las categorías predeterminadas.",
          ),
        });
      } finally {
        patchState(store, { seeding: false });
      }
      return created;
    },
  })),
  withHooks({
    onInit(store) {
      if (isBrowserPlatform()) void store.loadCategories();
    },
  }),
);

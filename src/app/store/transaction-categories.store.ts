import { computed, inject, InjectionToken } from "@angular/core";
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
  CategoriesService,
  categoriesControllerGetCategoriesResource,
} from "@app/api/generated/categories/categories.service";
import type { CategoryResponseDto } from "@app/api/generated/models/categoryResponseDto";
import type { CreateCategoryDto } from "@app/api/generated/models/createCategoryDto";
import type { UpdateCategoryDto } from "@app/api/generated/models/updateCategoryDto";
import { extractApiErrorMessage } from "@app/utils/api-error";
import { isBrowserPlatform } from "@app/utils/platform";
import {
  DEFAULT_CATEGORY_GROUPS,
  defaultCategoriesByGroup,
  sortCategories,
} from "@app/utils/transaction-categories";

type TransactionCategoriesState = {
  saving: boolean;
  seeding: boolean;
  seedError: string | null;
};

const initialState: TransactionCategoriesState = {
  saving: false,
  seeding: false,
  seedError: null,
};

export const TRANSACTION_CATEGORIES_STATE = new InjectionToken<TransactionCategoriesState>(
  "TransactionCategoriesState",
  { factory: () => initialState },
);

export const TransactionCategoriesStore = signalStore(
  { providedIn: "root" },
  withState(() => inject(TRANSACTION_CATEGORIES_STATE)),
  withProps(() => ({
    _categoriesResource: isBrowserPlatform() ? categoriesControllerGetCategoriesResource() : null,
  })),
  withComputed(({ _categoriesResource, seedError }) => ({
    categories: computed<CategoryResponseDto[]>(() => {
      if (!_categoriesResource || !_categoriesResource.hasValue()) return [];
      return sortCategories(_categoriesResource.value());
    }),
    loading: computed(() => _categoriesResource?.isLoading() ?? false),
    error: computed<string | null>(() => {
      if (seedError()) return seedError();
      const resourceError = _categoriesResource?.error();
      return resourceError
        ? extractApiErrorMessage(resourceError, "No se pudieron obtener las categorías.")
        : null;
    }),
  })),
  withComputed(({ _categoriesResource }) => ({
    canSeed: computed(
      () =>
        !!_categoriesResource && _categoriesResource.hasValue() && !_categoriesResource.isLoading(),
    ),
  })),
  withMethods((store, categoriesApi = inject(CategoriesService)) => ({
    clearCategories: () => {
      store._categoriesResource?.set([]);
      patchState(store, { seedError: null });
    },

    async loadCategories(): Promise<void> {
      patchState(store, { seedError: null });
      store._categoriesResource?.reload();
    },

    async createCategory(payload: CreateCategoryDto): Promise<CategoryResponseDto> {
      patchState(store, { saving: true, seedError: null });
      try {
        const category = await firstValueFrom(
          categoriesApi.categoriesControllerCreateCategory(payload),
        );
        store._categoriesResource?.reload();
        return category;
      } finally {
        patchState(store, { saving: false });
      }
    },

    async updateCategory(id: string, payload: UpdateCategoryDto): Promise<CategoryResponseDto> {
      patchState(store, { saving: true, seedError: null });
      try {
        const category = await firstValueFrom(
          categoriesApi.categoriesControllerUpdateCategory(id, payload),
        );
        store._categoriesResource?.reload();
        return category;
      } finally {
        patchState(store, { saving: false });
      }
    },

    async deleteCategory(id: string): Promise<void> {
      await firstValueFrom(categoriesApi.categoriesControllerDeleteCategory(id));
      store._categoriesResource?.reload();
    },

    async seedDefaultCategories(): Promise<number> {
      if (!store.canSeed()) throw new Error("categories_not_ready");

      patchState(store, { seeding: true, seedError: null });
      const existing = [...store.categories()];
      let created = 0;

      try {
        for (const { group, type } of DEFAULT_CATEGORY_GROUPS) {
          for (const rawName of defaultCategoriesByGroup[group] ?? []) {
            const name = rawName.trim();
            if (!name) continue;

            const exists = existing.some(
              (c) => c.type === type && c.name.trim().toLowerCase() === name.toLowerCase(),
            );
            if (exists) continue;

            const category = await firstValueFrom(
              categoriesApi.categoriesControllerCreateCategory({ name, type }),
            );
            existing.push(category);
            created++;
          }
        }
      } catch (e) {
        console.error("Error seeding default categories:", e);
        patchState(store, {
          seedError: extractApiErrorMessage(
            e,
            "No se pudieron importar las categorías predeterminadas.",
          ),
        });
      } finally {
        patchState(store, { seeding: false });
        if (created > 0) store._categoriesResource?.reload();
      }
      return created;
    },
  })),
);

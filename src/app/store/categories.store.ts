import { InjectionToken, inject } from "@angular/core";
import { patchState, signalStore, withHooks, withMethods, withState } from "@ngrx/signals";
import { firstValueFrom } from "rxjs";

import type { CreateCategoryPayload, UpdateCategoryPayload } from "@app/models/API_REQUESTS.model";
import type { Category, MoneyString, SpecialsCategoryItem } from "@app/models/API_RESPONSES.model";
import { ApiCallsService } from "@app/services/api-calls.service";
import { FormSubmitService } from "@app/services/form-submit.service";
import { isBrowserPlatform } from "@app/utils/platform";

type CategoriesState = {
  categories: SpecialsCategoryItem[];
  loading: boolean;
  error: string | null;
  saving: boolean;
};

const initialState: CategoriesState = {
  categories: [],
  loading: false,
  error: null,
  saving: false,
};

export const CATEGORIES_STATE = new InjectionToken<CategoriesState>("CategoriesState", {
  factory: () => initialState,
});

export const CategoriesStore = signalStore(
  { providedIn: "root" },
  withState(() => inject(CATEGORIES_STATE)),
  withMethods((store, api = inject(ApiCallsService), formSubmit = inject(FormSubmitService)) => ({
    clearCategories: () => patchState(store, { categories: [], error: null }),

    async createCategory(payload: CreateCategoryPayload): Promise<Category> {
      patchState(store, { saving: true });
      try {
        const category = await firstValueFrom(formSubmit.createCategory(payload));
        patchState(store, {
          categories: [
            ...store.categories(),
            {
              categoryId: category.id,
              categoryName: category.name,
              totalAmount: "0.00" as MoneyString,
            },
          ],
        });
        return category;
      } finally {
        patchState(store, { saving: false });
      }
    },

    async updateCategory(id: string, payload: UpdateCategoryPayload): Promise<void> {
      patchState(store, { loading: true });
      try {
        const category = await firstValueFrom(formSubmit.updateCategory(id, payload));
        patchState(store, {
          categories: store
            .categories()
            .map((c) =>
              c.categoryId === category.id
                ? { ...c, categoryName: category.name, categoryType: category.type }
                : c,
            ),
        });
      } finally {
        patchState(store, { loading: false });
      }
    },

    async deleteCategory(id: string): Promise<void> {
      await firstValueFrom(formSubmit.deleteCategory(id));
      patchState(store, {
        categories: store.categories().filter((c) => c.categoryId !== id),
      });
    },

    async updateCategories(): Promise<void> {
      patchState(store, { loading: true, error: null });
      try {
        const categories = await firstValueFrom(api.getMainCategories());
        patchState(store, { categories, loading: false });
      } catch (e) {
        console.error("Error fetching categories:", e);
        patchState(store, { categories: [], loading: false, error: "load_failed" });
      }
    },
  })),
  withHooks({
    onInit(store) {
      if (isBrowserPlatform()) void store.updateCategories();
    },
  }),
);

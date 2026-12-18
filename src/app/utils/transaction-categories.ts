import { HttpErrorResponse } from "@angular/common/http";

import type { Category, CategoryType } from "@app/models/API_RESPONSES.model";

import defaultCategoriesJson from "../constants/default-categories.json";
import { extractApiErrorMessage } from "./api-error";

export const sortCategories = (categories: Category[]): Category[] =>
  [...categories].sort((a, b) => a.name.localeCompare(b.name, "es"));

export const defaultCategoriesByGroup = defaultCategoriesJson as Record<string, string[]>;

export const DEFAULT_CATEGORY_GROUPS: ReadonlyArray<{ group: string; type: CategoryType }> = [
  { group: "Egreso", type: "expense" },
  { group: "Ingreso", type: "income" },
];

export const isCategoryInUseError = (error: unknown): boolean => {
  if (!(error instanceof HttpErrorResponse)) return false;

  const message = extractApiErrorMessage(error, "");
  return error.status === 409 || (error.status === 400 && /foreign key/i.test(message));
};

export const CATEGORY_IN_USE_MESSAGE = "Esta categoría tiene transacciones y no se puede eliminar.";

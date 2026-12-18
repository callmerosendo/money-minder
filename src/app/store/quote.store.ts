import { computed, inject, InjectionToken } from "@angular/core";
import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from "@ngrx/signals";
import { firstValueFrom } from "rxjs";

import type { DailyPhraseResponse } from "@app/models/API_RESPONSES.model";
import { ApiCallsService } from "@app/services/api-calls.service";
import { isBrowserPlatform } from "@app/utils/platform";

type QuoteState = { quote: DailyPhraseResponse | null; loading: boolean; error: boolean };

const initialState: QuoteState = { quote: null, loading: false, error: false };

const LOADING_QUOTE: DailyPhraseResponse = {
  phrase: "Se está cargando una frase",
  movie: "Money Minder",
  character: "Rosendo",
};
const ERROR_QUOTE: DailyPhraseResponse = {
  phrase: "No se pudo cargar la frase",
  movie: "Money Minder",
  character: "Rosendo",
};

export const QUOTE_STATE = new InjectionToken<QuoteState>("QuoteState", {
  factory: () => initialState,
});

export const QuoteStore = signalStore(
  { providedIn: "root" },
  withState(() => inject(QUOTE_STATE)),
  withComputed(({ quote, error }) => ({
    displayQuote: computed(() => quote() ?? (error() ? ERROR_QUOTE : LOADING_QUOTE)),
  })),
  withMethods((store, api = inject(ApiCallsService)) => ({
    resetQuote: () => patchState(store, initialState),

    async loadQuote(): Promise<void> {
      patchState(store, { loading: true, error: false });
      try {
        const quote = await firstValueFrom(api.getQuote());
        patchState(store, { quote: quote ?? null, loading: false });
      } catch (e) {
        console.error("Error fetching quote:", e);
        patchState(store, { loading: false, error: true });
      }
    },
  })),
  withHooks({
    onInit(store) {
      if (isBrowserPlatform()) void store.loadQuote();
    },
  }),
);

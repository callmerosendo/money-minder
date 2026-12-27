import { computed } from "@angular/core";
import { signalStore, withComputed, withMethods, withProps } from "@ngrx/signals";

import type { Quote } from "@app/api/generated/models/quote";
import { phrasesControllerGetPhrasesResource } from "@app/api/generated/phrases/phrases.service";
import { isBrowserPlatform } from "@app/utils/platform";

const LOADING_QUOTE: Quote = {
  phrase: "Se está cargando una frase",
  movie: "Money Minder",
  character: "Rosendo",
};
const ERROR_QUOTE: Quote = {
  phrase: "No se pudo cargar la frase",
  movie: "Money Minder",
  character: "Rosendo",
};

export const QuoteStore = signalStore(
  { providedIn: "root" },
  withProps(() => ({
    _resource: isBrowserPlatform() ? phrasesControllerGetPhrasesResource() : null,
  })),
  withComputed(({ _resource }) => ({
    quote: computed<Quote | null>(() => (_resource?.hasValue() ? _resource.value() : null)),
    loading: computed(() => _resource?.isLoading() ?? false),
    error: computed(() => Boolean(_resource?.error())),
  })),
  withComputed(({ quote, error }) => ({
    displayQuote: computed(() => quote() ?? (error() ? ERROR_QUOTE : LOADING_QUOTE)),
  })),
  withMethods(({ _resource }) => ({
    reloadQuote: () => _resource?.reload(),
  })),
);

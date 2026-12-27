import { provideHttpClient, withInterceptors } from "@angular/common/http";
import { type ApplicationConfig, provideZonelessChangeDetection } from "@angular/core";
import { provideClientHydration, withNoIncrementalHydration } from "@angular/platform-browser";
import {
  provideRouter,
  TitleStrategy,
  withComponentInputBinding,
  withInMemoryScrolling,
} from "@angular/router";

import { routes } from "./app.routes";
import { apiBaseUrlInterceptor } from "./core/interceptors/api-base-url.interceptor";
import { authInterceptor } from "./core/interceptors/auth.interceptor";
import { AppTitleStrategy } from "./strategies/title";

export const appConfig: ApplicationConfig = {
  providers: [
    provideClientHydration(withNoIncrementalHydration()),
    provideZonelessChangeDetection(),
    provideHttpClient(withInterceptors([apiBaseUrlInterceptor, authInterceptor])),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ anchorScrolling: "enabled" }),
    ),
    { provide: TitleStrategy, useClass: AppTitleStrategy },
  ],
};

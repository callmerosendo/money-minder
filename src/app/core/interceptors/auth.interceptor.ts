import { isPlatformBrowser } from "@angular/common";
import { HttpErrorResponse, type HttpInterceptorFn } from "@angular/common/http";
import { Injector, PLATFORM_ID, inject } from "@angular/core";
import { Router } from "@angular/router";
import { catchError, throwError } from "rxjs";

import { API_ORIGIN, AUTH_BASE_URL } from "@app/constants/api";
import { AuthCacheService } from "@app/services/auth-cache.service";

const isApiRequest = (url: string): boolean => url.startsWith(API_ORIGIN);

const isAuthSessionEndpoint = (url: string): boolean =>
  url.startsWith(`${AUTH_BASE_URL}/get-session`) || url.startsWith(`${AUTH_BASE_URL}/sign-out`);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!isApiRequest(req.url)) {
    return next(req);
  }

  const platformId = inject(PLATFORM_ID);
  const injector = inject(Injector);
  const router = inject(Router);

  const authReq = req.clone({
    withCredentials: true,
  });

  return next(authReq).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        isPlatformBrowser(platformId) &&
        !isAuthSessionEndpoint(req.url)
      ) {
        const authCache = injector.get(AuthCacheService);
        authCache.clearUser();
        if (!router.url.startsWith("/login")) {
          void router.navigate(["/login"]);
        }
      }

      return throwError(() => error);
    }),
  );
};

import { inject } from "@angular/core";
import { CanMatchFn } from "@angular/router";
import { AuthCacheService } from "@app/services/auth-cache.service";

export const isLoggedInGuard: CanMatchFn = () => inject(AuthCacheService).isLoggedIn();

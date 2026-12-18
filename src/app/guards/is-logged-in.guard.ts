import { inject } from "@angular/core";
import type { CanMatchFn } from "@angular/router";

import { AuthCacheService } from "@app/services/auth-cache.service";

export const isLoggedInGuard: CanMatchFn = () => inject(AuthCacheService).isLoggedIn();

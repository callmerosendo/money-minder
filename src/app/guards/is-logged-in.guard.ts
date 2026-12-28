import { inject } from "@angular/core";
import type { CanMatchFn } from "@angular/router";

import { AuthService } from "@app/services/auth-cache.service";

export const isLoggedInGuard: CanMatchFn = () => {
  const auth = inject(AuthService);
  return auth.ensureSession() !== null;
};

import { isPlatformBrowser } from "@angular/common";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Injectable, PLATFORM_ID, computed, inject, signal } from "@angular/core";
import { firstValueFrom } from "rxjs";

import { AUTH_BASE_URL, type OAuthProvider, authCallbackUrl } from "@app/constants/api";
import type { ApiSession } from "@app/models";

export interface User {
  id: string;
  name: string;
  email: string;
  firstName: string;
  lastName: string;
  picture: string;
}

const splitName = (name: string, email: string): { firstName: string; lastName: string } => {
  const trimmed = name?.trim();
  if (!trimmed) {
    return { firstName: email.split("@")[0] ?? "", lastName: "" };
  }
  const [firstName, ...rest] = trimmed.split(/\s+/);
  return { firstName, lastName: rest.join(" ") };
};

const toUser = (session: ApiSession | null): User | null => {
  if (!session?.user) return null;
  const { firstName, lastName } = splitName(session.user.name, session.user.email);
  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    firstName,
    lastName,
    picture: session.user.image ?? "",
  };
};

/**
 * Owns the Better Auth session for the application.
 *
 * The session lives exclusively in an HttpOnly cookie managed by the backend and sent by the
 * browser via `withCredentials: true`.
 */
@Injectable({
  providedIn: "root",
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly sessionError = signal(false);
  private sessionRequest: Promise<User | null> | null = null;

  private readonly currentUser = signal<User | null>(null);
  private readonly loadingSession = signal(true);

  readonly user = this.currentUser.asReadonly();
  readonly loading = this.loadingSession.asReadonly();
  readonly isLoggedIn = computed(() => this.currentUser() !== null);
  readonly hasSessionError = this.sessionError.asReadonly();

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      void this.ensureSession();
    } else {
      this.loadingSession.set(false);
    }
  }

  /** Resolves the current session once and caches the result. */
  ensureSession(force = false): Promise<User | null> {
    if (!isPlatformBrowser(this.platformId)) {
      this.loadingSession.set(false);
      return Promise.resolve(null);
    }

    if (!force && this.sessionRequest) return this.sessionRequest;

    this.loadingSession.set(true);
    this.sessionRequest = this.fetchSession().finally(() => {
      this.loadingSession.set(false);
    });

    return this.sessionRequest;
  }

  private async fetchSession(): Promise<User | null> {
    this.sessionError.set(false);
    try {
      const session = await firstValueFrom(
        this.http.get<ApiSession | null>(`${AUTH_BASE_URL}/get-session`),
      );
      const user = toUser(session);
      this.currentUser.set(user);
      return user;
    } catch (e) {
      const unauthorized = e instanceof HttpErrorResponse && e.status === 401;
      this.currentUser.set(null);
      this.sessionError.set(!unauthorized);
      if (!unauthorized) this.sessionRequest = null;
      return null;
    }
  }

  /**
   * Starts the OAuth flow by navigating to the backend endpoint, which in turn redirects to the
   * provider. A full navigation is used instead of an XHR so the provider's redirect chain and the
   * session cookie are handled by the browser.
   */
  login(provider: OAuthProvider): void {
    const callbackURL = encodeURIComponent(authCallbackUrl());
    window.location.assign(`${AUTH_BASE_URL}/${provider}?callbackURL=${callbackURL}`);
  }

  /**
   * Ends the session on the backend and clears the local cache. Returns `false` if the sign-out
   * request fails so callers do not falsely assume the server session was revoked.
   */
  async logout(): Promise<boolean> {
    try {
      await firstValueFrom(this.http.post(`${AUTH_BASE_URL}/sign-out`, {}));
    } catch {
      return false;
    }

    this.clearUser();
    window.location.assign("/login");
    return true;
  }

  /** Clears the local session cache. */
  clearUser(): void {
    this.currentUser.set(null);
    this.sessionRequest = null;
  }
}

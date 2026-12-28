import { NgOptimizedImage } from "@angular/common";
import { Component, inject, signal } from "@angular/core";

import { NavigationBttnComponent } from "@app/core/navigation-bttn";
import { AuthService } from "@app/services/auth-cache.service";

@Component({
  selector: "app-btn-login",
  templateUrl: "./btn-login.component.html",
  imports: [NgOptimizedImage, NavigationBttnComponent],
})
export class BtnLoginComponent {
  private readonly auth = inject(AuthService);

  readonly user = this.auth.user;
  readonly isLogged = this.auth.isLoggedIn;
  readonly loginError = signal(false);

  redirectTo(provider: "google" | "github"): void {
    this.loginError.set(false);
    try {
      this.auth.login(provider);
    } catch {
      this.loginError.set(true);
    }
  }

  async logout(): Promise<void> {
    await this.auth.logout();
  }

  onAvatarError(event: Event): void {
    (event.target as HTMLImageElement).style.visibility = "hidden";
  }
}

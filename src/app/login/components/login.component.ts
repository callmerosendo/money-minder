import { Component, inject } from "@angular/core";

import { BtnLoginComponent } from "@app/btn-login";
import { AuthService } from "@app/services/auth-cache.service";

@Component({
  imports: [BtnLoginComponent],
  selector: "app-login",
  templateUrl: "./login.component.html",
})
export default class LoginComponent {
  readonly isLogged = inject(AuthService).isLoggedIn;
}

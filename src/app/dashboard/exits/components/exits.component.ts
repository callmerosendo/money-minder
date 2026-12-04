import { Component, inject } from "@angular/core";

import { NotLoggedComponent } from "@app/core";
import { FormComponent, TableComponent } from "@app/dashboard/common";
import { AuthCacheService } from "@app/services";

@Component({
  selector: "app-exits",
  templateUrl: "./exits.component.html",
  imports: [FormComponent, TableComponent, NotLoggedComponent],
})
export default class ExitsComponent {
  readonly isLogged = inject(AuthCacheService).isLoggedIn;
  triggerUpdate = false;

  onFormSubmitted() {
    this.triggerUpdate = !this.triggerUpdate;
  }
}

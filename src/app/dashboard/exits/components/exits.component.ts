import { Component } from "@angular/core";

import { FormComponent, TableComponent } from "@app/dashboard/common";

@Component({
  selector: "app-exits",
  templateUrl: "./exits.component.html",
  imports: [FormComponent, TableComponent],
})
export default class ExitsComponent {
  triggerUpdate = false;

  onFormSubmitted() {
    this.triggerUpdate = !this.triggerUpdate;
  }
}

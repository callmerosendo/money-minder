import { Component } from "@angular/core";

import { FormComponent, TableComponent } from "@app/dashboard/common";

@Component({
  selector: "app-entries",
  templateUrl: "./entries.component.html",
  imports: [FormComponent, TableComponent],
})
export default class EntriesComponent {
  triggerUpdate = false;

  onFormSubmitted() {
    this.triggerUpdate = !this.triggerUpdate;
  }
}

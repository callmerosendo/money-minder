import { Component } from "@angular/core";

import { LoginBttnComponent, NavigationBttnComponent } from "@app/core";

import content from "../content.json";

@Component({
  selector: "app-home",
  templateUrl: "./home.component.html",
  imports: [LoginBttnComponent, NavigationBttnComponent],
})
export class HomeComponent {
  sections = content.sections;
  services = content.services;
  termsConds = content.termsConds;
}

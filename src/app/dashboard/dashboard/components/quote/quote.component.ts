import { Component, inject } from "@angular/core";

import { QuoteStore } from "@app/store/quote.store";

@Component({
  selector: "app-quote",
  templateUrl: "./quote.component.html",
})
export class QuoteComponent {
  readonly store = inject(QuoteStore);
  quote = this.store;
}

import { Component, inject } from "@angular/core";

import { SavingsCardComponent } from "@app/dashboard/common/savings-card/savings-card.component";
import { SavingsStore } from "@app/store/savings.store";

@Component({
  selector: "app-goal",
  templateUrl: "./goal.component.html",
  imports: [SavingsCardComponent],
})
export class GoalComponent {
  readonly store = inject(SavingsStore);
  savings = this.store.savings;
}

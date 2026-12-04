import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";

import { NotLoggedComponent } from "@app/core/not-logged/not-logged.component";
import { SubmitBttnComponent } from "@app/core/submit-bttn/submit-bttn.component";
import type { CreateSavingPayload, UpdateSavingPayload } from "@app/models/API_REQUESTS.model";
import type { Saving } from "@app/models/API_RESPONSES.model";
import { AlertService } from "@app/services/alert.service";
import { AuthCacheService } from "@app/services/auth-cache.service";
import { GoalModalDeleteComponent } from "./goal-modal-delete/gmd.component";
import { GoalModalEditComponent } from "./goal-modal-edit/gme.component";
import { SavingsStore } from "@app/store/savings.store";
import { SavingsCardComponent } from "@app/dashboard/common/savings-card/savings-card.component";

const emptyForm = (): CreateSavingPayload => ({
  name: "",
  targetAmount: 0,
  currentAmount: 0,
  targetDate: "",
});

type ModalState = { kind: "edit" | "delete"; saving: Saving } | null;

@Component({
  selector: "app-goals",
  templateUrl: "./goals.component.html",
  imports: [
    FormsModule,
    GoalModalEditComponent,
    GoalModalDeleteComponent,
    SubmitBttnComponent,
    NotLoggedComponent,
    SavingsCardComponent,
  ],
})
export default class GoalsComponent {
  private readonly alerts = inject(AlertService);
  readonly store = inject(SavingsStore);
  readonly isLogged = inject(AuthCacheService).isLoggedIn;

  readonly savings = this.store.savings;
  readonly modal = signal<ModalState>(null);
  readonly submitting = signal(false);
  formData = emptyForm();

  openModal(kind: "edit" | "delete", saving: Saving) {
    this.modal.set({ kind, saving });
  }

  closeModal() {
    this.modal.set(null);
  }

  async onNewSavingSubmit() {
    if (this.submitting()) return;
    this.submitting.set(true);
    try {
      await this.store.createSaving(this.formData);
      this.formData = emptyForm();
      this.alerts.showSuccess({ feature: "saving", action: "create" });
    } catch {
      this.alerts.showError({ feature: "saving", action: "create" });
    } finally {
      this.submitting.set(false);
    }
  }

  async editSaving(payload: UpdateSavingPayload) {
    const id = this.modal()?.saving.id;
    if (!id) return;
    try {
      await this.store.updateSaving(id, payload);
      this.closeModal();
      this.alerts.showInfo({ feature: "saving", action: "update" });
    } catch {
      this.alerts.showError({ feature: "saving", action: "update" });
    }
  }

  async deleteSaving(id: string) {
    try {
      this.store.removeSaving(id);
      this.closeModal();
      this.alerts.showInfo({ feature: "saving", action: "delete" });
    } catch {
      this.alerts.showError({ feature: "saving", action: "delete" });
    }
  }
}

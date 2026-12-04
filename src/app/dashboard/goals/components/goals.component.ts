import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";

import { NotLoggedComponent, SubmitBttnComponent } from "@app/core";
import type { CreateSavingPayload, Saving, UpdateSavingPayload } from "@app/models";
import { AlertService, AuthCacheService, FormSubmitService } from "@app/services";
import { GoalModalDeleteComponent } from "./goal-modal-delete";
import { GoalModalEditComponent } from "./goal-modal-edit";
import { SavingsStore } from "@app/store";
import { SavingsCardComponent } from "@app/dashboard/common/savings-card/savings-card.component";
import { firstValueFrom } from "rxjs";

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
  private readonly formSubmit = inject(FormSubmitService);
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
      const saving = await firstValueFrom(this.formSubmit.savingSubmit(this.formData));
      this.store.addSaving(saving);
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
      const updated = await firstValueFrom(this.formSubmit.editSaving(id, payload));
      this.store.editSaving(updated);
      this.closeModal();
      this.alerts.showInfo({ feature: "saving", action: "update" });
    } catch {
      this.alerts.showError({ feature: "saving", action: "update" });
    }
  }

  async deleteSaving(id: string) {
    try {
      await firstValueFrom(this.formSubmit.deleteSaving(id));
      this.store.removeSaving(id);
      this.closeModal();
      this.alerts.showInfo({ feature: "saving", action: "delete" });
    } catch {
      this.alerts.showError({ feature: "saving", action: "delete" });
    }
  }
}

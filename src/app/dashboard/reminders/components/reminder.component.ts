import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";

import { SubmitBttnComponent } from "@app/core/submit-bttn/submit-bttn.component";
import { RemindersCardComponent } from "@app/dashboard/common/reminders-card/reminders-card.component";
import type {
  CreateReminderPayload,
  ReminderRecurrence,
  UpdateReminderPayload,
} from "@app/models/API_REQUESTS.model";
import type { Reminder } from "@app/models/API_RESPONSES.model";
import { AlertService } from "@app/services/alert.service";
import { RemindersStore } from "@app/store/reminders.store";

import { ReminderDeleteComponent } from "./reminder-delete";
import { ReminderEditComponent } from "./reminder-edit";

const emptyForm = (): CreateReminderPayload => ({
  title: "",
  amount: undefined,
  dueAt: "",
  recurrence: "none",
});

type ModalState = { kind: "edit" | "delete"; reminder: Reminder } | null;

@Component({
  selector: "app-reminder",
  templateUrl: "./reminder.component.html",
  imports: [
    FormsModule,
    ReminderEditComponent,
    ReminderDeleteComponent,
    SubmitBttnComponent,
    RemindersCardComponent,
  ],
})
export default class RemindersComponent {
  private readonly alertService = inject(AlertService);
  readonly store = inject(RemindersStore);

  readonly reminders = this.store.reminders;
  readonly recurrenceOptions: ReminderRecurrence[] = ["none", "monthly", "yearly"];
  readonly modal = signal<ModalState>(null);
  formReminder = emptyForm();

  openModal(kind: "edit" | "delete", reminder: Reminder) {
    this.modal.set({ kind, reminder });
  }

  closeModal() {
    this.modal.set(null);
  }

  async onNewReminderSubmit() {
    if (this.store.saving()) return;
    try {
      await this.store.createReminder(this.formReminder);
      this.formReminder = emptyForm();
      this.alertService.showSuccess({ feature: "reminder", action: "create" });
    } catch {
      this.alertService.showError({ feature: "reminder", action: "create" });
    }
  }

  async onSave(payload: UpdateReminderPayload) {
    const id = this.modal()?.reminder.id;
    if (!id) return;
    try {
      await this.store.updateReminder(id, payload);
      this.closeModal();
      this.alertService.showInfo({ feature: "reminder", action: "update" });
    } catch {
      this.alertService.showError({ feature: "reminder", action: "update" });
    }
  }

  async onDelete(id: string) {
    try {
      await this.store.removeReminder(id);
      this.closeModal();
      this.alertService.showInfo({ feature: "reminder", action: "delete" });
    } catch {
      this.alertService.showError({ feature: "reminder", action: "delete" });
    }
  }
}

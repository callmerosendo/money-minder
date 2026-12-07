import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";

import { SubmitBttnComponent } from "@app/core/submit-bttn/submit-bttn.component";
import { RemindersCardComponent } from "@app/dashboard/common/reminders-card/reminders-card.component";
import type {
  CreateReminderPayload,
  Reminder,
  ReminderRecurrence,
  UpdateReminderPayload,
} from "@app/models";
import { AlertService, FormSubmitService } from "@app/services";
import { RemindersStore } from "@app/store/reminders.store";

import { ReminderDeleteComponent } from "./reminder-delete";
import { ReminderEditComponent } from "./reminder-edit";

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
  private readonly formSubmit = inject(FormSubmitService);
  readonly store = inject(RemindersStore);
  selectedReminder: Reminder | null = null;
  isReminderEditOpen = signal<boolean>(false);
  isReminderDeleteOpen = signal<boolean>(false);
  reminders = this.store.reminders;
  readonly alertService = inject(AlertService);
  readonly recurrenceOptions: ReminderRecurrence[] = ["none", "monthly", "yearly"];
  formReminder: CreateReminderPayload = {
    title: "",
    amount: undefined,
    dueAt: "",
    recurrence: "none",
  };

  onNewReminderSubmit() {
    this.formSubmit.reminderSubmit(this.formReminder).subscribe({
      next: (reminder) => {
        this.alertService.showSuccess({ feature: "reminder", action: "create" });
        this.store.addReminder(reminder);
        this.formReminder = {
          title: "",
          amount: undefined,
          dueAt: "",
          recurrence: "none",
        };
      },
      error: () => {
        this.alertService.showError({ feature: "reminder", action: "create" });
      },
    });
  }

  onCloseModal() {
    this.isReminderEditOpen.set(false);
    this.selectedReminder = null;
  }

  openReminderEdit(reminder: Reminder) {
    this.selectedReminder = reminder;
    this.isReminderEditOpen.set(true);
  }

  openReminderDelete(reminder: Reminder) {
    this.selectedReminder = reminder;
    this.isReminderDeleteOpen.set(true);
  }

  closeReminderDelete() {
    this.isReminderDeleteOpen.set(false);
    this.selectedReminder = null;
  }

  onDelete(id: string) {
    this.formSubmit.deleteReminder(id).subscribe({
      next: () => {
        this.closeReminderDelete();
        this.store.removeReminder(id);
        this.alertService.showInfo({ feature: "reminder", action: "delete" });
      },
      error: () => {
        this.alertService.showError({ feature: "reminder", action: "delete" });
      },
    });
  }

  onSave(editReminder: UpdateReminderPayload) {
    const reminderId = this.selectedReminder?.id;
    if (!reminderId) return;

    this.formSubmit.editReminder(reminderId, editReminder).subscribe({
      next: (reminder) => {
        this.alertService.showInfo({ feature: "reminder", action: "update" });
        this.onCloseModal();
        this.store.editReminder(reminder);
      },
      error: () => {
        this.alertService.showError({ feature: "reminder", action: "update" });
      },
    });
  }
}

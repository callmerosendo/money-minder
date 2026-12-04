import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { NotLoggedComponent, SubmitBttnComponent } from "@app/core";
import type {
  CreateReminderPayload,
  Reminder,
  ReminderRecurrence,
  UpdateReminderPayload,
} from "@app/models";
import { AlertService, AuthCacheService, FormSubmitService } from "@app/services";
import { ReminderDeleteComponent } from "./reminder-delete";
import { ReminderEditComponent } from "./reminder-edit";
import { RemindersStore } from "@app/store";
import { RemindersCardComponent } from "@app/dashboard/common/reminders-card/reminders-card.component";

@Component({
  selector: "app-reminder",
  templateUrl: "./reminder.component.html",
  imports: [
    FormsModule,
    ReminderEditComponent,
    ReminderDeleteComponent,
    SubmitBttnComponent,
    NotLoggedComponent,
    RemindersCardComponent,
  ],
})
export default class RemindersComponent {
  private readonly formSubmit = inject(FormSubmitService);
  readonly store = inject(RemindersStore);
  readonly isLogged = inject(AuthCacheService).isLoggedIn;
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

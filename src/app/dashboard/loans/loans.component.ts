import { CurrencyPipe, DatePipe } from "@angular/common";
import { Component, type Signal, computed, inject } from "@angular/core";
import { type FormGroup, ReactiveFormsModule } from "@angular/forms";

import { SubmitBttnComponent } from "@app/core/submit-bttn/submit-bttn.component";
import type { UpdateLoanPaymentPayload } from "@app/models/API_REQUESTS.model";
import type { LoanDirection, LoanPaymentHistoryItem } from "@app/models/API_RESPONSES.model";
import { AlertService } from "@app/services/alert.service";
import { FormSubmitService } from "@app/services/form-submit.service";
import { LoansFormService } from "@app/services/loans-form.service";
import { LoansStateService } from "@app/services/loans-state.service";
import { PaymentStateService } from "@app/services/payment-state.service";

@Component({
  selector: "app-loans",
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, SubmitBttnComponent],
  templateUrl: "./loans.component.html",
  providers: [LoansFormService, LoansStateService, PaymentStateService],
})
export default class LoansComponent {
  private readonly loansForm = inject(LoansFormService);
  private readonly loansState = inject(LoansStateService);
  private readonly paymentState = inject(PaymentStateService);
  private readonly alertService = inject(AlertService);
  private readonly formSubmit = inject(FormSubmitService);

  readonly loans = this.loansState.loans;
  readonly editingPaymentId = this.paymentState.editingPaymentId;

  readonly addLoanForm: Signal<FormGroup> = computed(() => this.loansForm.createLoanForm());
  readonly editPaymentForm: Signal<FormGroup> = computed(() => this.loansForm.createEditForm());
  readonly addPaymentForm: Signal<FormGroup> = computed(() => this.loansForm.createPaymentForm());

  directionLabel(direction: LoanDirection): string {
    return direction === "lent" ? "Prestado a alguien" : "Dinero prestado a mí";
  }

  handleAddLoan(): void {
    if (this.addLoanForm().invalid) return;

    try {
      this.loansState.addLoan(this.loansForm.getLoanFormData(this.addLoanForm()));
      this.alertService.showSuccess({ feature: "loan", action: "create" });
      this.loansState.updateLoans();
      this.loansForm.resetForm(this.addLoanForm());
    } catch {
      this.alertService.showError({ feature: "loan", action: "create" });
    }

    this.formSubmit.addLoan(this.loansForm.getLoanFormData(this.addLoanForm())).subscribe({
      next: () => {
        // The create endpoint returns the raw record; refetch so the list has
        // the computed totals and payments.
      },
      error: () => this.alertService.showError({ feature: "loan", action: "create" }),
    });
  }

  handleAddPayment(loanId: string): void {
    if (this.addPaymentForm().invalid) return;

    const paymentData = this.loansForm.getPaymentFormData(this.addPaymentForm());
    this.paymentState.addPayment(loanId, paymentData).subscribe({
      next: () => {
        this.alertService.showSuccess({ feature: "payment", action: "create" });
        this.loansForm.resetForm(this.addPaymentForm());
        this.loansState.addPayment(loanId, paymentData);
      },
      error: () => this.alertService.showError({ feature: "payment", action: "create" }),
    });
  }

  toggleEditMode(paymentId: string): void {
    this.paymentState.toggleEditMode(paymentId);
    const payment = this.findPayment(paymentId);
    if (payment) {
      this.loansForm.setEditFormValues(this.editPaymentForm(), payment);
    }
  }

  cancelEdit(): void {
    this.paymentState.cancelEdit();
    this.loansForm.resetForm(this.editPaymentForm());
  }

  confirmEditPayment(loanId: string, paymentId: string): void {
    if (this.editPaymentForm().invalid) return;

    const editData: UpdateLoanPaymentPayload = this.loansForm.getEditFormData(
      this.editPaymentForm(),
    );

    this.paymentState.editPayment(loanId, paymentId, editData).subscribe({
      next: () => {
        this.alertService.showInfo({ feature: "loan", action: "update" });
        this.loansState.updatePayment(loanId, paymentId, editData);
        this.cancelEdit();
      },
      error: () => this.alertService.showError({ feature: "loan", action: "update" }),
    });
  }

  private findPayment(paymentId: string): LoanPaymentHistoryItem | undefined {
    return this.loans()
      .flatMap((loan) => loan.lastFivePayments)
      .find((payment) => payment.id === paymentId);
  }
}

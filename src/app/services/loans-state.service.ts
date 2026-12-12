import { Injectable, inject } from "@angular/core";

import type {
  CreateLoanPayload,
  CreateLoanPaymentPayload,
  UpdateLoanPaymentPayload,
} from "@app/models/API_REQUESTS.model";
import { LoansStore } from "@app/store/loans.store";

@Injectable()
export class LoansStateService {
  private store = inject(LoansStore);

  get loans() {
    return this.store.loans;
  }

  addLoan(newLoan: CreateLoanPayload): void {
    this.store.createLoan(newLoan);
  }

  updateLoans(): void {
    this.store.updateLoans();
  }

  addPayment(loanId: string, paymentData: CreateLoanPaymentPayload): void {
    this.store.addPayment(loanId, paymentData);
  }

  updatePayment(loanId: string, paymentId: string, editData: UpdateLoanPaymentPayload): void {
    this.store.updatePayment(loanId, paymentId, editData);
  }
}

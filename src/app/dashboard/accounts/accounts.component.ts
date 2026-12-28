import { CurrencyPipe, DatePipe } from "@angular/common";
import { Component, HostListener, computed, inject, signal } from "@angular/core";
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { RouterLink } from "@angular/router";

import type { AccountResponseDto } from "@app/api/generated/models/accountResponseDto";
import { SubmitBttnComponent } from "@app/core/submit-bttn/submit-bttn.component";
import type { WritableAccountType } from "@app/models/api.model";
import type { AccountType } from "@app/models/API_RESPONSES.model";
import { AlertService } from "@app/services/alert.service";
import { AccountsStore } from "@app/store/accounts.store";
import { extractApiErrorMessage } from "@app/utils/api-error";
import { isValidNonNegativeMoney, toMoney } from "@app/utils/money";

interface AccountForm {
  name: FormControl<string>;
  type: FormControl<WritableAccountType>;
  openingBalance: FormControl<number>;
  openingBalanceDate: FormControl<string>;
}

@Component({
  selector: "app-accounts",
  imports: [ReactiveFormsModule, SubmitBttnComponent, CurrencyPipe, RouterLink, DatePipe],
  templateUrl: "./accounts.component.html",
})
export default class AccountsComponent {
  readonly store = inject(AccountsStore);
  readonly alertService = inject(AlertService);

  /** Credit cards have their own page and metadata, so they are not listed here. */
  readonly accounts = computed(() =>
    this.store.accounts().filter((account) => account.type !== "credit_card"),
  );
  readonly archiveTarget = signal<AccountResponseDto | null>(null);

  readonly accountTypes: Array<{ value: WritableAccountType; label: string }> = [
    { value: "bank", label: "Banco" },
    { value: "cash", label: "Efectivo" },
    { value: "savings", label: "Ahorros" },
  ];

  readonly formData = this.buildForm();

  private buildForm() {
    return new FormGroup<AccountForm>({
      name: new FormControl("", {
        nonNullable: true,
        validators: [Validators.required],
      }),
      type: new FormControl<WritableAccountType>("bank", {
        nonNullable: true,
        validators: [Validators.required],
      }),
      openingBalance: new FormControl(0, {
        nonNullable: true,
        validators: [Validators.required, Validators.min(0)],
      }),
      openingBalanceDate: new FormControl(this.localToday(), {
        nonNullable: true,
        validators: [Validators.required],
      }),
    });
  }

  onSubmit(): void {
    if (this.formData.invalid) {
      this.handleInvalidForm();
      return;
    }

    const values = this.formData.getRawValue();

    if (!isValidNonNegativeMoney(values.openingBalance)) {
      this.showWarning("El saldo inicial no puede ser negativo y admite máximo dos decimales");
      return;
    }

    try {
      this.store.createAccount({
        name: values.name.trim(),
        type: values.type,
        openingBalance: toMoney(values.openingBalance),
        openingBalanceDate: values.openingBalanceDate,
      });
      this.alertService.showSuccess({ feature: "account", action: "create" });
      this.resetForm();
    } catch (e) {
      this.handleError(e, "No se pudo crear la cuenta");
    }
  }

  accountTypeLabel(type: AccountType): string {
    switch (type) {
      case "cash":
        return "Efectivo";
      case "savings":
        return "Ahorros";
      case "credit_card":
        return "Tarjeta de crédito";
      default:
        return "Banco";
    }
  }

  openArchive(account: AccountResponseDto): void {
    this.archiveTarget.set(account);
  }

  closeArchive(): void {
    this.archiveTarget.set(null);
  }

  @HostListener("document:keydown.escape")
  onEscape(): void {
    if (this.archiveTarget()) this.closeArchive();
  }

  confirmArchive(event?: Event): void {
    // The archive form has no formGroup, so Angular does not cancel the native
    // submit; without this the browser would reload the page.
    event?.preventDefault();

    const account = this.archiveTarget();

    if (!account) return;

    try {
      this.store.archiveAccount(account.id);
      this.closeArchive();
      this.alertService.showSuccess({ feature: "account", action: "delete" });
    } catch (e) {
      this.closeArchive();
      this.handleError(e, "No se pudo archivar la cuenta.", "delete");
    }
  }

  private handleInvalidForm(): void {
    if (!this.formData.get("name")?.value.trim()) {
      this.showWarning("Agrega un nombre para la cuenta");
      return;
    }

    if (!this.formData.get("openingBalanceDate")?.value) {
      this.showWarning("Selecciona la fecha del saldo inicial");
      return;
    }

    if (this.formData.get("openingBalance")?.hasError("min")) {
      this.showWarning("El saldo inicial no puede ser negativo");
      return;
    }

    this.showWarning("Revisa los datos de la cuenta");
  }

  private showWarning(customMessage: string): void {
    this.alertService.showWarning({ feature: "account", action: "create", customMessage });
  }

  private handleError(
    error: unknown,
    fallback: string,
    action: "create" | "delete" = "create",
  ): void {
    this.alertService.showError({
      feature: "account",
      action,
      customMessage: extractApiErrorMessage(error, fallback),
    });
  }

  private resetForm(): void {
    this.formData.reset({
      name: "",
      type: "bank",
      openingBalance: 0,
      openingBalanceDate: this.localToday(),
    });
  }

  /** Today's date in local time as `YYYY-MM-DD`. */
  private localToday(): string {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
    return local.toISOString().slice(0, 10);
  }
}

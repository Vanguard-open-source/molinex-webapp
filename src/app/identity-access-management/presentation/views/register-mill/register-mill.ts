import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PlanPurchaseStore } from '../../../../commercial-engagement/application/plan-purchase.store';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ApiError, toApiError } from '../../../../shared/infrastructure/api-error';
import { IamStore } from '../../../application/iam.store';
import { passwordFits } from '../../../domain/model/password-policy';
import { apiErrorKey } from '../../../../shared/infrastructure/api-error';

const passwordLength = (control: AbstractControl<string>) =>
  passwordFits(control.value) ? null : { tooLong: true };

@Component({
  selector: 'app-register-mill',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    RouterLink,
    TranslatePipe,
  ],
  templateUrl: './register-mill.html',
  styleUrl: '../identity-view.css',
})
export class RegisterMill {
  readonly #store = inject(IamStore);
  readonly #purchase = inject(PlanPurchaseStore);
  readonly #destroy = inject(DestroyRef);
  protected readonly paid = signal(false);
  readonly #router = inject(Router);
  protected readonly submitting = signal(false);
  protected readonly error = signal<ApiError | null>(null);
  protected readonly errorKey = apiErrorKey;
  protected readonly form = inject(FormBuilder).nonNullable.group({
    fullName: ['', [Validators.required, Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: ['', [Validators.required, passwordLength]],
    millName: ['', [Validators.required, Validators.maxLength(150)]],
    companyName: ['', [Validators.required, Validators.maxLength(150)]],
  });

  constructor() {
    if (!this.#purchase.recovery()) {
      void this.#router.navigate(['/commercial/plans']);
      return;
    }
    this.#purchase
      .refresh()
      .pipe(takeUntilDestroyed(this.#destroy))
      .subscribe({
        next: (p) => {
          if (p.state !== 'PAID') {
            void this.#router.navigate(['/commercial/purchase']);
            return;
          }
          this.form.controls.email.setValue(p.email);
          this.paid.set(true);
        },
        error: () => void this.#router.navigate(['/commercial/purchase']),
      });
  }
  protected submit(): void {
    if (this.submitting() || !this.paid()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.error.set(null);
    this.#store
      .registerMillOwner({
        ...this.form.getRawValue(),
        purchaseId: this.#purchase.recovery()!.id,
        purchaseToken: this.#purchase.recovery()!.token,
      })
      .subscribe({
        next: () =>
          void this.#router.navigate(['/iam/sign-in'], { queryParams: { registered: true } }),
        error: (error: unknown) => {
          this.submitting.set(false);
          this.error.set(toApiError(error));
        },
      });
  }
}

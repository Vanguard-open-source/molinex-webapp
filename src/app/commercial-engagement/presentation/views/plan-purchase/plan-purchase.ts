import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { PlanPurchaseStore } from '../../../application/plan-purchase.store';
@Component({
  selector: 'app-plan-purchase',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  templateUrl: './plan-purchase.html',
  styleUrl: './plan-purchase.css',
})
export class PlanPurchaseView {
  protected readonly store = inject(PlanPurchaseStore);
  readonly #route = inject(ActivatedRoute);
  readonly #destroy = inject(DestroyRef);
  protected readonly busy = signal(false);
  protected readonly error = signal(false);
  protected readonly plan = this.#route.snapshot.queryParamMap.get('plan') ?? '';
  protected readonly canceled = this.#route.snapshot.queryParamMap.get('payment') === 'canceled';
  protected readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
  });
  constructor() {
    if (this.store.recovery()) this.refresh();
    const timer = window.setInterval(() => {
      if (this.store.purchase()?.state === 'PENDING_PAYMENT' && !this.busy()) this.refresh();
    }, 5000);
    this.#destroy.onDestroy(() => window.clearInterval(timer));
  }
  protected start() {
    if (this.form.invalid || this.busy() || !this.plan) {
      this.form.markAllAsTouched();
      return;
    }
    this.busy.set(true);
    this.error.set(false);
    this.store
      .start(this.form.getRawValue().email, this.plan)
      .pipe(takeUntilDestroyed(this.#destroy))
      .subscribe({
        next: () => this.busy.set(false),
        error: () => {
          this.error.set(true);
          this.busy.set(false);
        },
      });
  }
  protected refresh() {
    if (this.busy()) return;
    this.busy.set(true);
    this.store
      .refresh()
      .pipe(takeUntilDestroyed(this.#destroy))
      .subscribe({
        next: () => {
          this.error.set(false);
          this.busy.set(false);
        },
        error: () => {
          this.error.set(true);
          this.busy.set(false);
        },
      });
  }
  protected cancel() {
    this.busy.set(true);
    this.error.set(false);
    this.store
      .cancel()
      .pipe(takeUntilDestroyed(this.#destroy))
      .subscribe({
        next: () => this.busy.set(false),
        error: () => {
          this.error.set(true);
          this.busy.set(false);
        },
      });
  }
  protected pay() {
    this.busy.set(true);
    this.error.set(false);
    this.store
      .checkout()
      .pipe(takeUntilDestroyed(this.#destroy))
      .subscribe({
        next: (c) => {
          const url = new URL(c.url);
          if (url.protocol !== 'https:' || url.hostname !== 'checkout.stripe.com') {
            this.error.set(true);
            this.busy.set(false);
            return;
          }
          window.location.assign(url.href);
        },
        error: () => {
          this.error.set(true);
          this.busy.set(false);
        },
      });
  }
  protected downloadRecovery() {
    const key = this.store.recovery();
    if (!key) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(key)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Molinex-compra-PRIVADO.json';
    link.click();
    URL.revokeObjectURL(url);
  }
  protected async restore(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file || file.size > 4096 || !this.store.restore(await file.text())) {
      this.error.set(true);
      return;
    }
    this.refresh();
  }
}

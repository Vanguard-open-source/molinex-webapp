import { Component, computed, ElementRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { IamStore } from '../../../application/iam.store';
import { iamErrorKey } from '../../../infrastructure/iam-error';
import { ActivatedRoute } from '@angular/router';
import { safeReturnUrl } from '../../../infrastructure/return-url';

@Component({
  selector: 'app-sign-in',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    RouterLink,
    TranslatePipe,
  ],
  templateUrl: './sign-in.html',
  styleUrl: './sign-in.css',
})
export class SignIn {
  protected readonly store = inject(IamStore);
  readonly #router = inject(Router);
  readonly #route = inject(ActivatedRoute);
  readonly #element = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly registered = this.#route.snapshot.queryParamMap.get('registered') === 'true';
  protected readonly error = signal<string | null>(null);
  protected readonly redirecting = signal(false);
  protected readonly busy = computed(() => this.store.loading() || this.redirecting());
  protected readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  protected submit(): void {
    if (this.busy()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.#element.nativeElement.querySelector<HTMLElement>('input.ng-invalid')?.focus();
      return;
    }
    this.error.set(null);
    this.store.signIn(this.form.getRawValue()).subscribe({
      next: () => {
        this.redirecting.set(true);
        this.form.controls.password.reset();
        const requested = safeReturnUrl(this.#route.snapshot.queryParamMap.get('returnUrl'));
        void this.#router
          .navigateByUrl(requested ?? this.store.homeRoute())
          .then((navigated) => {
            if (!navigated) this.redirecting.set(false);
          })
          .catch(() => {
            this.redirecting.set(false);
            this.error.set('iam.errors.service');
          });
      },
      error: (error: unknown) => {
        this.error.set(iamErrorKey(error));
        this.#element.nativeElement.querySelector<HTMLElement>('[role="alert"]')?.focus();
      },
    });
  }
}

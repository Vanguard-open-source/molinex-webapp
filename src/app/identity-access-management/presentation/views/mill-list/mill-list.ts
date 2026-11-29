import { DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroupDirective, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslatePipe } from '@ngx-translate/core';
import { ApiError, toApiError } from '../../../../shared/infrastructure/api-error';
import { AsyncState } from '../../../../shared/presentation/components/async-state/async-state';
import { IamStore } from '../../../application/iam.store';
import { MillsStore } from '../../../application/mills.store';
import { Mill } from '../../../domain/model/mill.entity';
import { apiErrorKey } from '../../../../shared/infrastructure/api-error';

@Component({
  selector: 'app-mill-list',
  imports: [
    AsyncState,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    TranslatePipe,
  ],
  templateUrl: './mill-list.html',
  styleUrl: '../team-view.css',
})
export class MillList implements OnInit {
  readonly #destroy = inject(DestroyRef);
  #switchRequest: Subscription | null = null;
  protected readonly iam = inject(IamStore);
  protected readonly store = inject(MillsStore);
  readonly #builder = inject(FormBuilder);
  protected readonly selected = signal<Mill | null>(null);
  protected readonly switching = signal(false);
  protected readonly switchError = signal<ApiError | null>(null);
  protected readonly created = signal<string | null>(null);
  protected readonly errorKey = apiErrorKey;
  protected readonly passwordForm = this.#builder.nonNullable.group({
    password: ['', Validators.required],
  });
  protected readonly millForm = this.#builder.nonNullable.group({
    name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(150)]],
    companyName: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(150)]],
  });

  ngOnInit(): void {
    this.store.load();
  }

  protected choose(mill: Mill): void {
    if (this.switching() || mill.status !== 'ACTIVE') return;
    this.selected.set(mill);
    this.switchError.set(null);
    this.passwordForm.reset();
  }

  protected switchMill(): void {
    const mill = this.selected();
    if (!mill || this.passwordForm.invalid || this.switching()) return;
    this.switching.set(true);
    this.#switchRequest = this.iam
      .selectMill(mill.id, this.passwordForm.getRawValue().password)
      .pipe(takeUntilDestroyed(this.#destroy))
      .subscribe({
        error: (error: unknown) => {
          this.switching.set(false);
          this.switchError.set(toApiError(error));
        },
      });
  }

  protected cancelSelection(): void {
    this.#switchRequest?.unsubscribe();
    this.#switchRequest = null;
    this.switching.set(false);
    this.selected.set(null);
    this.passwordForm.reset();
    this.switchError.set(null);
  }
  protected createMill(view: FormGroupDirective): void {
    if (this.millForm.invalid || this.store.state.loading()) {
      this.millForm.markAllAsTouched();
      return;
    }
    this.created.set(null);
    this.store.create(this.millForm.getRawValue()).subscribe({
      next: (mill) => {
        this.created.set(mill.name);
        view.resetForm();
      },
      error: () => undefined,
    });
  }
}

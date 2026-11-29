import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AsyncState } from '../../../../shared/presentation/components/async-state/async-state';
import { BaseForm } from '../../../../shared/presentation/components/base-form/base-form';
import { toDateTimeLocal } from '../../../../shared/presentation/utils/date-time';
import { notBlank } from '../../../../shared/presentation/validators/numeric-validators';
import { ProductionManagementStore } from '../../../application/production-management.store';
import { ProductionBatch } from '../../../domain/model/production-batch.entity';

@Component({
  imports: [
    AsyncState,
    DecimalPipe,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    ReactiveFormsModule,
    TranslatePipe,
  ],
  selector: 'app-production-batch-form',
  styleUrl: './production-batch-form.css',
  templateUrl: './production-batch-form.html',
})
export class ProductionBatchForm extends BaseForm {
  protected readonly store = inject(ProductionManagementStore);
  readonly #formBuilder = inject(FormBuilder);
  readonly #route = inject(ActivatedRoute);
  readonly #router = inject(Router);

  protected readonly form = this.#formBuilder.nonNullable.group({
    code: ['', [Validators.required, notBlank, Validators.maxLength(50)]],
    receptionId: [this.#requestedReceptionId(), [Validators.required, Validators.min(1)]],
    registeredAt: [toDateTimeLocal(new Date()), Validators.required],
  });

  constructor() {
    super();
    this.store.load();
  }

  protected submit(): void {
    if (this.store.loading()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const productionBatch = new ProductionBatch({
      id: 0,
      code: value.code.trim(),
      receptionId: value.receptionId,
      registeredAt: new Date(value.registeredAt),
    });

    // The failure is shown from the store, and the form keeps the entered values.
    this.store.createBatch(productionBatch).subscribe({
      next: () => this.navigateToList(),
      error: () => undefined,
    });
  }

  protected navigateToList(): void {
    this.#router.navigate(['/production/batches']).then();
  }

  protected measurementUnitSymbol(unit: string): string {
    return unit === 'METRIC_TON' ? 't' : 'kg';
  }

  #requestedReceptionId(): number {
    const receptionId = Number(this.#route.snapshot.queryParamMap.get('receptionId'));
    return Number.isInteger(receptionId) && receptionId > 0 ? receptionId : 0;
  }
}

import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AsyncState } from '../../../../shared/presentation/components/async-state/async-state';
import { BaseForm } from '../../../../shared/presentation/components/base-form/base-form';
import { toDateTimeLocal } from '../../../../shared/presentation/utils/date-time';
import { notBlank } from '../../../../shared/presentation/validators/numeric-validators';
import { AssetMaintenanceStore } from '../../../application/asset-maintenance.store';
import { MachineCode } from '../../../domain/model/machine-code';
import { Machine } from '../../../domain/model/machine.entity';
import { MachineStatus } from '../../../domain/model/machine-status';

@Component({
  imports: [
    AsyncState,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    ReactiveFormsModule,
    TranslatePipe,
  ],
  selector: 'app-machine-form',
  styleUrl: './machine-form.css',
  templateUrl: './machine-form.html',
})
export class MachineForm extends BaseForm {
  protected readonly store = inject(AssetMaintenanceStore);
  protected readonly statuses: readonly MachineStatus[] = [
    'OPERATIONAL',
    'REQUIRES_ATTENTION',
    'UNDER_MAINTENANCE',
    'OUT_OF_SERVICE',
  ];
  readonly #formBuilder = inject(FormBuilder);
  readonly #router = inject(Router);
  protected readonly form = this.#formBuilder.nonNullable.group({
    code: ['', [Validators.required, notBlank, Validators.maxLength(50)]],
    name: ['', [Validators.required, notBlank, Validators.maxLength(120)]],
    model: ['', [Validators.required, notBlank, Validators.maxLength(120)]],
    status: ['OPERATIONAL' as MachineStatus, Validators.required],
    statusChangedAt: [
      toDateTimeLocal(new Date()),
      [
        Validators.required,
        (control) =>
          Number.isFinite(new Date(control.value).getTime()) ? null : { invalidDate: true },
      ],
    ],
  });

  constructor() {
    super();
    this.store.loadMachines();
  }

  protected submit(): void {
    if (this.store.loading()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    if (this.store.codeExists(value.code)) {
      this.form.controls.code.setErrors({ duplicate: true });
      this.form.controls.code.markAsTouched();
      return;
    }

    this.store.addMachine(
      new Machine({
        id: 0,
        code: new MachineCode(value.code),
        name: value.name,
        model: value.model,
        status: value.status,
        statusChangedAt: new Date(value.statusChangedAt),
      }),
      () => this.navigateToMachinery(),
    );
  }

  protected navigateToMachinery(): void {
    this.#router.navigate(['/assets/machinery']).then();
  }
}

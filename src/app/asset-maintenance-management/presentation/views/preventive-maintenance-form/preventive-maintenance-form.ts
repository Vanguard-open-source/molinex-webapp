import { SessionCoordinator } from '../../../../shared/application/session-coordinator';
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
import { MaintenanceDescription } from '../../../domain/model/maintenance-description';
import { MaintenanceRecord } from '../../../domain/model/maintenance-record.entity';
import { TechnicianReference } from '../../../domain/model/technician-reference';

const DEFAULT_SCHEDULE_OFFSET_DAYS = 1;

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
  selector: 'app-preventive-maintenance-form',
  styleUrl: './preventive-maintenance-form.css',
  templateUrl: './preventive-maintenance-form.html',
})
export class PreventiveMaintenanceForm extends BaseForm {
  protected readonly store = inject(AssetMaintenanceStore);
  readonly #session = inject(SessionCoordinator);
  readonly #formBuilder = inject(FormBuilder);
  readonly #router = inject(Router);
  protected readonly form = this.#formBuilder.nonNullable.group({
    machineId: [0, [Validators.required, Validators.min(1)]],
    performedAt: [
      this.#defaultSchedule(),
      [
        Validators.required,
        (control) =>
          Number.isFinite(new Date(control.value).getTime()) ? null : { invalidDate: true },
      ],
    ],
    responsibleDisplayName: [
      this.#session.principal()?.displayName ?? '',
      [Validators.required, notBlank, Validators.maxLength(150)],
    ],
    description: ['', [Validators.required, notBlank, Validators.maxLength(2000)]],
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

    const principalId = this.#session.principal()?.id;
    if (!principalId) {
      void this.#router.navigate(['/iam/sign-in']);
      return;
    }
    const value = this.form.getRawValue();
    if (!this.store.machineExists(value.machineId)) {
      this.form.controls.machineId.setErrors({ unknownMachine: true });
      this.form.controls.machineId.markAsTouched();
      return;
    }

    this.store.addMaintenanceRecord(
      new MaintenanceRecord({
        id: 0,
        machineId: value.machineId,
        type: 'PREVENTIVE',
        performedAt: new Date(value.performedAt),
        description: new MaintenanceDescription(value.description),
        responsible: new TechnicianReference(principalId, value.responsibleDisplayName),
      }),
      () => this.navigateToMaintenance(),
    );
  }

  protected navigateToMaintenance(): void {
    this.#router.navigate(['/assets/maintenance']).then();
  }

  #defaultSchedule(): string {
    const date = new Date();
    date.setDate(date.getDate() + DEFAULT_SCHEDULE_OFFSET_DAYS);
    date.setHours(8, 0, 0, 0);
    return toDateTimeLocal(date);
  }
}

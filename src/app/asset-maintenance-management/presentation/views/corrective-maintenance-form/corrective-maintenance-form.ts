import { SessionCoordinator } from '../../../../shared/application/session-coordinator';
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
import { AssetMaintenanceStore } from '../../../application/asset-maintenance.store';
import { CorrectiveMaintenanceDetails } from '../../../domain/model/corrective-maintenance-details';
import { MaintenanceDescription } from '../../../domain/model/maintenance-description';
import { MaintenanceRecord } from '../../../domain/model/maintenance-record.entity';
import { TechnicianReference } from '../../../domain/model/technician-reference';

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
  selector: 'app-corrective-maintenance-form',
  styleUrl: './corrective-maintenance-form.css',
  templateUrl: './corrective-maintenance-form.html',
})
export class CorrectiveMaintenanceForm extends BaseForm {
  protected readonly store = inject(AssetMaintenanceStore);
  readonly #session = inject(SessionCoordinator);
  readonly #formBuilder = inject(FormBuilder);
  readonly #router = inject(Router);
  readonly #query = inject(ActivatedRoute).snapshot.queryParamMap;
  protected readonly form = this.#formBuilder.nonNullable.group({
    machineId: [this.#requestedId('machineId') ?? 0, [Validators.required, Validators.min(1)]],
    performedAt: [
      toDateTimeLocal(new Date()),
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
    failure: ['', [Validators.required, notBlank, Validators.maxLength(2000)]],
    cause: ['', [Validators.maxLength(2000)]],
    actionTaken: ['', [Validators.required, notBlank, Validators.maxLength(2000)]],
    downtimeMinutes: this.#formBuilder.control<number | null>(null, [
      Validators.min(0),
      Validators.pattern(/^[0-9]+$/),
    ]),
    anomalyId: this.#formBuilder.control<number | null>(this.#requestedId('anomalyId'), [
      Validators.min(1),
      Validators.pattern(/^[0-9]+$/),
    ]),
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

    const correctiveDetails = new CorrectiveMaintenanceDetails({
      failure: value.failure,
      cause: value.cause,
      actionTaken: value.actionTaken,
      downtimeMinutes: value.downtimeMinutes,
    });
    this.store.addMaintenanceRecord(
      new MaintenanceRecord({
        id: 0,
        machineId: value.machineId,
        type: 'CORRECTIVE',
        performedAt: new Date(value.performedAt),
        description: new MaintenanceDescription(value.actionTaken),
        responsible: new TechnicianReference(principalId, value.responsibleDisplayName),
        anomalyId: value.anomalyId,
        correctiveDetails,
      }),
      () =>
        void this.#router.navigate(['/assets/maintenance'], {
          queryParams: { machineId: value.machineId },
        }),
    );
  }

  protected navigateToMaintenance(): void {
    this.#router.navigate(['/assets/maintenance']).then();
  }

  #requestedId(name: string): number | null {
    const id = Number(this.#query.get(name));
    return Number.isInteger(id) && id > 0 ? id : null;
  }
}

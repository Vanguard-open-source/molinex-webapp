import { DecimalPipe } from '@angular/common';
import { Component, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, FormGroupDirective, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { TranslatePipe } from '@ngx-translate/core';
import { AsyncState } from '../../../../shared/presentation/components/async-state/async-state';
import { LocalDatePipe } from '../../../../shared/presentation/pipes/local-date.pipe';
import { toDateTimeLocal } from '../../../../shared/presentation/utils/date-time';
import {
  maxDecimals,
  notBlank,
} from '../../../../shared/presentation/validators/numeric-validators';
import { OperationalIntelligenceStore } from '../../../application/operational-intelligence.store';
import { OperationalReading } from '../../../domain/model/operational-reading.entity';
import { MachineFilter } from '../../components/machine-filter/machine-filter';

@Component({
  selector: 'app-operational-readings',
  imports: [
    AsyncState,
    DecimalPipe,
    LocalDatePipe,
    MachineFilter,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    ReactiveFormsModule,
    TranslatePipe,
  ],
  templateUrl: './readings.html',
  styleUrl: '../../intelligence-view.css',
})
export class OperationalReadings {
  protected readonly store = inject(OperationalIntelligenceStore);
  readonly #formBuilder = inject(FormBuilder);
  protected readonly machineId = signal<number | null>(null);
  protected readonly saved = signal(false);
  private readonly formDirective = viewChild(FormGroupDirective);
  protected readonly form = this.#formBuilder.group({
    machineId: this.#formBuilder.control<number | null>(null, [
      Validators.required,
      Validators.min(1),
      Validators.pattern(/^[0-9]+$/),
    ]),
    variableName: this.#formBuilder.nonNullable.control('', [
      Validators.required,
      notBlank,
      Validators.maxLength(100),
    ]),
    value: this.#formBuilder.control<number | null>(null, [
      Validators.required,
      maxDecimals(4),
      (control) =>
        control.value === null || (Number.isFinite(control.value) && Math.abs(control.value) < 1e14)
          ? null
          : { invalidMeasurement: true },
    ]),
    unitSymbol: this.#formBuilder.nonNullable.control('', [
      Validators.required,
      notBlank,
      Validators.maxLength(30),
    ]),
    recordedAt: this.#formBuilder.nonNullable.control(toDateTimeLocal(new Date()), [
      Validators.required,
      (control) =>
        Number.isFinite(new Date(control.value).getTime()) ? null : { invalidDate: true },
    ]),
  });

  constructor() {
    this.store.loadMachines();
    this.load();
  }

  protected load(): void {
    this.store.loadReadings(this.machineId());
  }

  protected filterByMachine(machineId: number | null): void {
    this.machineId.set(machineId);
    this.load();
  }

  protected submit(): void {
    if (this.store.loading()) return;
    this.saved.set(false);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const reading = new OperationalReading({
      id: 0,
      machineId: value.machineId!,
      variableName: value.variableName.trim(),
      value: value.value!,
      unitSymbol: value.unitSymbol.trim(),
      recordedAt: new Date(value.recordedAt),
    });
    this.store.ingestReading(reading).subscribe({
      next: () => {
        this.saved.set(true);
        // The same machine and variable stay selected to record the next value.
        this.formDirective()?.resetForm({
          ...value,
          value: null,
          recordedAt: toDateTimeLocal(new Date()),
        });
        this.load();
      },
      error: () => undefined,
    });
  }
}

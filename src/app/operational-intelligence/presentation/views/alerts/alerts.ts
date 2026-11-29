import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { TranslatePipe } from '@ngx-translate/core';
import { AsyncState } from '../../../../shared/presentation/components/async-state/async-state';
import { LocalDatePipe } from '../../../../shared/presentation/pipes/local-date.pipe';
import { OperationalIntelligenceStore } from '../../../application/operational-intelligence.store';
import { ALERT_STATUSES, AlertStatus } from '../../../domain/model/alert-status';
import { MachineFilter } from '../../components/machine-filter/machine-filter';
import { priorityBadge } from '../../utils/badges';

@Component({
  selector: 'app-alert-list',
  imports: [
    AsyncState,
    DecimalPipe,
    LocalDatePipe,
    MachineFilter,
    MatButtonModule,
    MatFormFieldModule,
    MatSelectModule,
    TranslatePipe,
  ],
  templateUrl: './alerts.html',
  styleUrl: '../../intelligence-view.css',
})
export class AlertList {
  protected readonly store = inject(OperationalIntelligenceStore);
  protected readonly statuses = ALERT_STATUSES;
  protected readonly priorityBadge = priorityBadge;
  protected readonly machineId = signal<number | null>(null);
  protected readonly status = signal<AlertStatus | null>(null);

  constructor() {
    this.store.loadMachines();
    this.load();
  }

  protected load(): void {
    this.store.loadAlerts({ machineId: this.machineId(), status: this.status() });
  }

  protected filterByMachine(machineId: number | null): void {
    this.machineId.set(machineId);
    this.load();
  }

  protected filterByStatus(status: AlertStatus | null): void {
    this.status.set(status);
    this.load();
  }

  protected acknowledge(id: number): void {
    this.store.acknowledgeAlert(id).subscribe({ error: () => undefined });
  }

  protected close(id: number): void {
    this.store.closeAlert(id).subscribe({ error: () => undefined });
  }
}

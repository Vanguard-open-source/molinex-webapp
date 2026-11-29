import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { map } from 'rxjs';
import { AsyncState } from '../../../../shared/presentation/components/async-state/async-state';
import { LocalDatePipe } from '../../../../shared/presentation/pipes/local-date.pipe';
import { AssetMaintenanceStore } from '../../../application/asset-maintenance.store';

@Component({
  imports: [
    AsyncState,
    LocalDatePipe,
    MatButtonModule,
    MatFormFieldModule,
    MatProgressSpinner,
    MatSelectModule,
    RouterLink,
    TranslatePipe,
  ],
  selector: 'app-maintenance-overview',
  styleUrl: './maintenance-overview.css',
  templateUrl: './maintenance-overview.html',
})
export class MaintenanceOverview {
  protected readonly store = inject(AssetMaintenanceStore);
  readonly #route = inject(ActivatedRoute);
  readonly #router = inject(Router);
  protected readonly selectedMachineId = toSignal(
    this.#route.queryParamMap.pipe(map((params) => Number(params.get('machineId')) || null)),
    { initialValue: Number(this.#route.snapshot.queryParamMap.get('machineId')) || null },
  );
  protected readonly selectedMachine = computed(() => {
    const machineId = this.selectedMachineId();
    return machineId ? (this.store.machineMap().get(machineId) ?? null) : null;
  });
  protected readonly maintenanceRecords = computed(() => {
    const machineId = this.selectedMachineId();
    return [...this.store.maintenanceRecords()]
      .filter((record) => !machineId || record.machineId === machineId)
      .sort((first, second) => second.performedAt.getTime() - first.performedAt.getTime());
  });
  protected readonly preventiveCount = computed(
    () => this.maintenanceRecords().filter((record) => record.type === 'PREVENTIVE').length,
  );
  protected readonly correctiveCount = computed(
    () => this.maintenanceRecords().filter((record) => record.type === 'CORRECTIVE').length,
  );
  protected readonly upcomingCount = computed(
    () =>
      this.maintenanceRecords().filter(
        (record) => record.type === 'PREVENTIVE' && this.isUpcoming(record.performedAt),
      ).length,
  );
  protected readonly coveredMachineCount = computed(
    () => new Set(this.maintenanceRecords().map((record) => record.machineId)).size,
  );

  constructor() {
    this.store.load();
  }

  protected isUpcoming(date: Date): boolean {
    return date.getTime() > Date.now();
  }

  protected updateMachineFilter(machineId: number | null): void {
    this.#router
      .navigate([], {
        relativeTo: this.#route,
        queryParams: { machineId },
        queryParamsHandling: 'merge',
      })
      .then();
  }
}

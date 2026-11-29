import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { IntelligenceFeatureAccess } from '../../../infrastructure/intelligence-feature-access';
import { AsyncState } from '../../../../shared/presentation/components/async-state/async-state';
import { OperationalIntelligenceStore } from '../../../application/operational-intelligence.store';
import { MachineFilter } from '../../components/machine-filter/machine-filter';
import { priorityBadge } from '../../utils/badges';

@Component({
  selector: 'app-maintenance-recommendations',
  imports: [AsyncState, MachineFilter, MatButtonModule, RouterLink, TranslatePipe],
  templateUrl: './recommendations.html',
  styleUrl: '../../intelligence-view.css',
})
export class MaintenanceRecommendations {
  protected readonly store = inject(OperationalIntelligenceStore);
  readonly #access = inject(IntelligenceFeatureAccess);
  protected readonly priorityBadge = priorityBadge;
  protected readonly machineId = signal<number | null>(null);
  protected readonly offersMaintenance = computed(() =>
    this.#access.includes('MAINTENANCE_MANAGEMENT'),
  );

  constructor() {
    this.store.loadMachines();
    this.load();
  }

  protected load(): void {
    this.store.loadRecommendations(this.machineId());
  }

  protected filterByMachine(machineId: number | null): void {
    this.machineId.set(machineId);
    this.load();
  }
}

import '@angular/compiler';
import { Injector, runInInjectionContext, signal } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { vi } from 'vitest';
import {
  SessionCoordinator,
  SessionPrincipal,
} from '../../../../shared/application/session-coordinator';
import { AssetMaintenanceStore } from '../../../application/asset-maintenance.store';
import { Machine } from '../../../domain/model/machine.entity';
import { MaintenanceRecord } from '../../../domain/model/maintenance-record.entity';

export function setupAssetForm<T>(create: () => T, query: Record<string, string> = {}) {
  const navigate = vi.fn().mockResolvedValue(true);
  const principal = signal<SessionPrincipal | null>({ id: 4, displayName: 'Technician' });
  const store = {
    loading: signal(false),
    loadMachines: vi.fn(),
    error: signal(null),
    machines: signal([]),
    codeExists: vi.fn(() => false),
    machineExists: vi.fn((id: number) => id === 7),
    addMachine: vi.fn((_machine: Machine, _success?: () => void) => undefined),
    addMaintenanceRecord: vi.fn((_record: MaintenanceRecord, _success?: () => void) => undefined),
  };
  const injector = Injector.create({
    providers: [
      { provide: AssetMaintenanceStore, useValue: store },
      { provide: SessionCoordinator, useValue: { principal } },
      { provide: FormBuilder, useValue: new FormBuilder() },
      { provide: Router, useValue: { navigate } },
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { queryParamMap: convertToParamMap(query) } },
      },
    ],
  });
  return { form: runInInjectionContext(injector, create), store, navigate, principal };
}

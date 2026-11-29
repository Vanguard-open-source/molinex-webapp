import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';
import { vi } from 'vitest';
import { ApiError } from '../../../../shared/infrastructure/api-error';
import { AssetMaintenanceStore } from '../../../application/asset-maintenance.store';
import { MaintenanceRecordAssembler } from '../../../infrastructure/maintenance-record-assembler';
import { MaintenanceOverview } from './maintenance-overview';

function setup() {
  const assembler = new MaintenanceRecordAssembler();
  const resource = {
    id: 11,
    machineId: 7,
    type: 'CORRECTIVE' as const,
    performedAt: '2026-11-27T10:00:00Z',
    description: 'Inspection',
    responsiblePrincipalId: 4,
    responsibleDisplayName: 'Technician',
    anomalyId: null,
    failure: 'Vibration',
    cause: null,
    actionTaken: 'Older action',
    downtimeMinutes: null,
  };
  const records = signal([
    assembler.toEntityFromResource(resource),
    assembler.toEntityFromResource({
      ...resource,
      id: 12,
      performedAt: '2026-11-28T10:00:00Z',
      actionTaken: 'Newest action',
    }),
    assembler.toEntityFromResource({
      ...resource,
      id: 13,
      machineId: 8,
      actionTaken: 'Other machine action',
    }),
  ]);
  const params = new BehaviorSubject(convertToParamMap({ machineId: '7' }));
  const failure = signal<ApiError | null>(null);
  const pending = signal(false);
  const store = {
    machines: signal([]),
    machineMap: () => new Map(),
    maintenanceRecords: records,
    load: vi.fn(),
    pending: () => pending(),
    failed: () => failure(),
  };
  TestBed.configureTestingModule({
    imports: [MaintenanceOverview],
    providers: [
      provideRouter([]),
      provideTranslateService({ lang: 'en' }),
      { provide: AssetMaintenanceStore, useValue: store },
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { queryParamMap: params.value }, queryParamMap: params },
      },
    ],
  });
  const fixture = TestBed.createComponent(MaintenanceOverview);
  fixture.detectChanges();
  return { fixture, store, params, failure, pending };
}
describe('Maintenance history view', () => {
  it('loads and filters history by machine, newest intervention first', () => {
    const { fixture, store } = setup();
    expect(store.load).toHaveBeenCalledTimes(1);
    const cards = fixture.nativeElement.querySelectorAll('.maintenance-card');
    expect(cards).toHaveLength(2);
    expect(cards[0].textContent).toContain('Newest action');
    expect(fixture.nativeElement.textContent).not.toContain('Other machine action');
    expect(store.maintenanceRecords().map((record) => record.id)).toEqual([11, 12, 13]);
  });
  it('renders unknown cause and downtime as unavailable instead of zero minutes', () => {
    const { fixture } = setup();
    const values = fixture.nativeElement.querySelectorAll('.corrective-details dd');
    expect(values[1].textContent.trim()).toBe('—');
    expect(values[3].textContent.trim()).toBe('—');
  });
  it('reacts to a machine filter change without showing the previous machine history', () => {
    const { fixture, params } = setup();
    params.next(convertToParamMap({ machineId: '8' }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.maintenance-card')).toHaveLength(1);
    expect(fixture.nativeElement.textContent).toContain('Other machine action');
    expect(fixture.nativeElement.textContent).not.toContain('Newest action');
  });
  it('keeps loading and error states distinct from a genuinely empty history', () => {
    const { fixture, store, pending, failure } = setup();
    store.maintenanceRecords.set([]);
    pending.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('mat-spinner')).not.toBeNull();
    pending.set(false);
    failure.set(new ApiError('Service unavailable', 503));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role=alert]')).not.toBeNull();
    fixture.nativeElement.querySelector('app-async-state button').click();
    expect(store.load).toHaveBeenCalledTimes(2);
    failure.set(null);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role=alert]')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('.maintenance-card')).toHaveLength(0);
    expect(fixture.nativeElement.textContent).toContain('maintenance.empty');
  });
});

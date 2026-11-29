import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { AssetMaintenanceStore } from '../../../application/asset-maintenance.store';
import { MachineAssembler } from '../../../infrastructure/machine-assembler';
import { ApiError } from '../../../../shared/infrastructure/api-error';
import { MachineryOverview } from './machinery-overview';

function setup() {
  const machines = signal([
    new MachineAssembler().toEntityFromResource({
      id: 7,
      code: 'M-7',
      name: 'Husker',
      model: 'H-200',
      status: 'OPERATIONAL',
      statusChangedAt: null,
    }),
    new MachineAssembler().toEntityFromResource({
      id: 8,
      code: 'M-8',
      name: 'Polisher',
      model: 'P-300',
      status: 'UNDER_MAINTENANCE',
      statusChangedAt: '2026-11-28T10:00:00Z',
    }),
  ]);
  const failure = signal<ApiError | null>(null);
  const store = {
    machines,
    machineCount: () => machines().length,
    countByStatus: (status: string) =>
      machines().filter((machine) => machine.status === status).length,
    loadMachines: vi.fn(),
    pending: () => false,
    failed: () => failure(),
  };
  TestBed.configureTestingModule({
    imports: [MachineryOverview],
    providers: [
      provideRouter([]),
      provideTranslateService({ lang: 'en' }),
      { provide: AssetMaintenanceStore, useValue: store },
    ],
  });
  const fixture = TestBed.createComponent(MachineryOverview);
  fixture.detectChanges();
  return { fixture, store, failure };
}
describe('Machinery inventory view', () => {
  it('loads current machinery and renders unknown timestamps as unavailable', () => {
    const { fixture, store } = setup();
    expect(store.loadMachines).toHaveBeenCalledTimes(1);
    expect(fixture.nativeElement.textContent).toContain('Husker');
    expect(fixture.nativeElement.textContent).toContain('—');
    expect(fixture.nativeElement.textContent).not.toContain('1970');
    expect(fixture.nativeElement.querySelector('.status-badge--under_maintenance')).not.toBeNull();
  });
  it('filters the visible inventory by model without changing the source data', () => {
    const { fixture, store } = setup();
    const search = fixture.nativeElement.querySelector('input[type=search]');
    search.value = 'h-200';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.machine-card')).toHaveLength(1);
    expect(fixture.nativeElement.textContent).toContain('Husker');
    expect(fixture.nativeElement.textContent).not.toContain('Polisher');
    expect(store.machines()).toHaveLength(2);
  });
  it('displays a failed load with a retry action rather than reporting an empty inventory', () => {
    const { fixture, failure, store } = setup();
    store.machines.set([]);
    failure.set(new ApiError('Access denied', 403));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role=alert]')).not.toBeNull();
    const retry = fixture.nativeElement.querySelector('app-async-state button');
    retry.click();
    expect(store.loadMachines).toHaveBeenCalledTimes(2);
  });
});

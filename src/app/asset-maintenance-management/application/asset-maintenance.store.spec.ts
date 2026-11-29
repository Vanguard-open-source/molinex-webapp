import '@angular/compiler';
import { HttpErrorResponse } from '@angular/common/http';
import { Injector, runInInjectionContext } from '@angular/core';
import { of, Subject } from 'rxjs';
import { vi } from 'vitest';
import { Machine } from '../domain/model/machine.entity';
import { MachineCode } from '../domain/model/machine-code';
import { AssetMaintenanceApi } from '../infrastructure/asset-maintenance-api';
import { AssetMaintenanceStore } from './asset-maintenance.store';

const machine = () =>
  new Machine({
    id: 7,
    code: new MachineCode('M-7'),
    name: 'Husker',
    model: 'H-200',
    status: 'UNDER_MAINTENANCE',
    statusChangedAt: new Date('2026-11-28T10:00:00Z'),
  });
function setup(overrides: Partial<AssetMaintenanceApi> = {}) {
  const api = {
    getMachines: vi.fn(() => of([])),
    getMaintenanceRecords: vi.fn(() => of([])),
    createMachine: vi.fn(() => of(machine())),
    ...overrides,
  };
  const injector = Injector.create({
    providers: [{ provide: AssetMaintenanceApi, useValue: api }],
  });
  return { store: runInInjectionContext(injector, () => new AssetMaintenanceStore()), api };
}
describe('Asset request state', () => {
  it('keeps one load failure when an independent concurrent load succeeds', () => {
    const machines = new Subject<Machine[]>();
    const maintenance = new Subject<never[]>();
    const { store } = setup({
      getMachines: () => machines,
      getMaintenanceRecords: () => maintenance,
    });
    store.load();
    machines.error(
      new HttpErrorResponse({ status: 403, error: { code: 'FORBIDDEN', detail: 'Access denied' } }),
    );
    expect(store.loading()).toBe(true);
    maintenance.next([]);
    maintenance.complete();
    expect(store.loading()).toBe(false);
    expect(store.failed('load-machines')?.status).toBe(403);
    expect(store.failed('load-machines')?.explanation).toBe('Access denied');
    expect(store.failed('load-maintenance')).toBeNull();
  });
  it('deduplicates pending loads', () => {
    const response = new Subject<Machine[]>();
    const getMachines = vi.fn(() => response);
    const { store } = setup({ getMachines });
    store.loadMachines();
    store.loadMachines();
    expect(getMachines).toHaveBeenCalledTimes(1);
    response.next([machine()]);
    response.complete();
    expect(store.machineCount()).toBe(1);
    expect(store.countByStatus('UNDER_MAINTENANCE')).toBe(1);
  });
  it('posts once while pending and does not retry a rejected machine registration', () => {
    const response = new Subject<Machine>();
    const createMachine = vi.fn(() => response);
    const success = vi.fn();
    const { store } = setup({ createMachine });
    store.addMachine(machine(), success);
    store.addMachine(machine(), success);
    expect(createMachine).toHaveBeenCalledTimes(1);
    response.error(new HttpErrorResponse({ status: 409 }));
    expect(store.failed('create-machine')?.status).toBe(409);
    expect(store.loading()).toBe(false);
    expect(store.machines()).toEqual([]);
    expect(success).not.toHaveBeenCalled();
  });
  it('uses only the confirmed server identity and refreshes observable machine state', () => {
    const { store } = setup();
    const submitted = machine();
    submitted.id = 0;
    const success = vi.fn();
    store.addMachine(submitted, success);
    expect(store.machineMap().has(0)).toBe(false);
    expect(store.machineMap().get(7)?.status).toBe('UNDER_MAINTENANCE');
    expect(success).toHaveBeenCalledTimes(1);
    expect(store.loading()).toBe(false);
  });
});

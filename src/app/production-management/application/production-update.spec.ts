import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { apiUrl } from '../../shared/infrastructure/api-url';
import { ProductionManagementStore } from './production-management.store';
import { ProductionRecordAssembler } from '../infrastructure/production-record-assembler';
describe('production overview after update', () => {
  it('applies the confirmed server record without editing immutable identifiers or recording time', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const store = TestBed.inject(ProductionManagementStore),
      http = TestBed.inject(HttpTestingController);
    const original = {
      id: 1,
      batchId: 2,
      processName: 'Demo process',
      processedWeightValue: 10,
      processedWeightUnit: 'KILOGRAM' as const,
      startedAt: '2026-11-01T10:00:00Z',
      finishedAt: null,
      status: 'IN_PROGRESS' as const,
      recordedAt: '2026-11-01T10:00:00Z',
    };
    store.load();
    http.expectOne(apiUrl('/production-batches')).flush([]);
    http.expectOne(apiUrl('/raw-material-receptions')).flush([]);
    http.expectOne(apiUrl('/production-records')).flush([original]);
    const updated = {
      ...original,
      processedWeightValue: 8,
      finishedAt: '2026-11-01T11:00:00Z',
      status: 'COMPLETED' as const,
    };
    store.updateRecord(new ProductionRecordAssembler().toEntityFromResource(updated)).subscribe();
    const put = http.expectOne(apiUrl('/production-records/1'));
    expect(put.request.method).toBe('PUT');
    expect(put.request.body.id).toBeUndefined();
    expect(put.request.body.recordedAt).toBeUndefined();
    expect(store.productionRecords()[0].details.status).toBe('IN_PROGRESS');
    put.flush(updated);
    expect(store.productionRecords()[0].details.status).toBe('COMPLETED');
    expect(store.productionRecords()[0].details.processedWeight.value).toBe(8);
    expect(store.productionRecordCount()).toBe(1);
    http.verify();
  });
});

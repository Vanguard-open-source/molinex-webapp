import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { intelligenceUrl } from '../../../infrastructure/intelligence-api-endpoint';
import { OperationalAnomalies } from './anomalies';

describe('Filtered anomaly history after acknowledgement', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());
  it('refreshes the active filters only after acknowledgement is confirmed', () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateService({ lang: 'en' }),
      ],
    });
    const fixture = TestBed.createComponent(OperationalAnomalies);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    const resource = {
      id: 2,
      readingId: 3,
      machineId: 7,
      variableName: 'temperature',
      measuredValue: 85,
      unitSymbol: 'C',
      minimumValue: null,
      maximumValue: 80,
      detectedAt: '2026-11-28T10:00:00Z',
      status: 'DETECTED',
      priority: 'HIGH',
      recommendation: null,
    };
    http.expectOne(intelligenceUrl('/machines')).flush([]);
    http.expectOne(intelligenceUrl('/operational-anomalies')).flush([resource]);
    const view = fixture.componentInstance as unknown as {
      filterByMachine(id: number): void;
      filterByStatus(status: string): void;
      acknowledge(id: number): void;
    };
    view.filterByMachine(7);
    http.expectOne((r) => r.url === intelligenceUrl('/operational-anomalies')).flush([resource]);
    view.filterByStatus('DETECTED');
    http.expectOne((r) => r.url === intelligenceUrl('/operational-anomalies')).flush([resource]);
    view.acknowledge(2);
    http.expectNone((r) => r.url === intelligenceUrl('/operational-anomalies'));
    http
      .expectOne(intelligenceUrl('/operational-anomalies/2/acknowledgement'))
      .flush({ ...resource, status: 'ACKNOWLEDGED' });
    const refresh = http.expectOne((r) => r.url === intelligenceUrl('/operational-anomalies'));
    expect(refresh.request.params.get('machineId')).toBe('7');
    expect(refresh.request.params.get('status')).toBe('DETECTED');
    refresh.flush([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(0);
  });
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MatSelect } from '@angular/material/select';
import { provideTranslateService } from '@ngx-translate/core';
import { intelligenceUrl } from '../../../infrastructure/intelligence-api-endpoint';
import { OperationalAnomalies } from './anomalies';

const resource = {
  id: 2,
  readingId: 3,
  variableName: 'temperature',
  measuredValue: 85,
  unitSymbol: 'C',
  minimumValue: null,
  maximumValue: 80,
  detectedAt: '2026-11-28T10:00:00Z',
  status: 'ACKNOWLEDGED',
  priority: 'HIGH',
  recommendation: null,
};
function setup() {
  TestBed.configureTestingModule({
    imports: [OperationalAnomalies],
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      provideTranslateService({ lang: 'en' }),
    ],
  });
  const fixture = TestBed.createComponent(OperationalAnomalies);
  fixture.detectChanges();
  const http = TestBed.inject(HttpTestingController);
  http.expectOne(intelligenceUrl('/machines')).flush([{ id: 7, code: 'M-7', name: 'Husker' }]);
  http.expectOne(intelligenceUrl('/operational-anomalies')).flush([resource]);
  fixture.detectChanges();
  return { fixture, http };
}
describe('Anomaly history and actions', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());
  it('shows the measurement unit, a textual priority, and only the next legal action', () => {
    const { fixture } = setup();
    const row = fixture.nativeElement.querySelector('.data-table tbody tr');
    expect(row.textContent).toContain('85 C');
    expect(row.querySelector('.badge').textContent).toContain('HIGH');
    expect(row.querySelectorAll('button')).toHaveLength(1);
    expect(row.querySelector('button').textContent).toContain('intelligence.resolve');
    expect(row.textContent).toContain('—');
  });
  it('reloads the selected lifecycle filter and shows an empty response honestly', () => {
    const { fixture, http } = setup();
    const selects = fixture.debugElement.queryAll(By.directive(MatSelect));
    selects[selects.length - 1].componentInstance.valueChange.emit('RESOLVED');
    const request = http.expectOne((req) => req.url === intelligenceUrl('/operational-anomalies'));
    expect(request.request.params.get('status')).toBe('RESOLVED');
    request.flush([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.data-table tbody tr')).toHaveLength(0);
    expect(fixture.nativeElement.textContent).toContain('intelligence.anomalies.empty');
  });
});

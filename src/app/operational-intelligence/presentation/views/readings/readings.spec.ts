import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { provideTranslateService } from '@ngx-translate/core';
import { intelligenceUrl } from '../../../infrastructure/intelligence-api-endpoint';
import { MachineFilter } from '../../components/machine-filter/machine-filter';
import { OperationalReadings } from './readings';

function setup() {
  TestBed.configureTestingModule({
    imports: [OperationalReadings],
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      provideTranslateService({ lang: 'en' }),
    ],
  });
  const fixture = TestBed.createComponent(OperationalReadings);
  fixture.detectChanges();
  const http = TestBed.inject(HttpTestingController);
  http.expectOne(intelligenceUrl('/machines')).flush([{ id: 7, code: 'M-7', name: 'Husker' }]);
  http.expectOne(intelligenceUrl('/operational-readings')).flush([]);
  fixture.detectChanges();
  const form = (fixture.componentInstance as unknown as { form: FormGroup }).form;
  return { fixture, http, form };
}
const reading = {
  id: 25,
  machineId: 7,
  variableName: 'temperature',
  value: 0,
  unitSymbol: 'C',
  recordedAt: '2026-11-28T10:00:00.000Z',
};
describe('Machine-filtered readings view', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());
  it('queries the chosen machine and displays a real zero with its unit', () => {
    const { fixture, http } = setup();
    fixture.debugElement
      .query(By.directive(MachineFilter))
      .componentInstance.selectedChange.emit(7);
    const request = http.expectOne((req) => req.url === intelligenceUrl('/operational-readings'));
    expect(request.request.params.get('machineId')).toBe('7');
    request.flush([reading]);
    fixture.detectChanges();
    const row = fixture.nativeElement.querySelector('.data-table tbody tr');
    expect(row.textContent).toContain('M-7');
    expect(row.textContent).toContain('0 C');
  });
  it('resets only the measurement after confirmed storage, keeping the machine and variable', () => {
    const { fixture, http, form } = setup();
    form.setValue({
      machineId: 7,
      variableName: 'temperature',
      value: 0,
      unitSymbol: 'C',
      recordedAt: '2026-11-28T10:00',
    });
    fixture.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    const request = http.expectOne(intelligenceUrl('/operational-readings'));
    expect(request.request.method).toBe('POST');
    expect(form.get('value')?.value).toBe(0);
    request.flush(reading);
    http.expectOne(intelligenceUrl('/operational-readings')).flush([reading]);
    fixture.detectChanges();
    expect(form.get('machineId')?.value).toBe(7);
    expect(form.get('variableName')?.value).toBe('temperature');
    expect(form.get('value')?.value).toBeNull();
    expect(fixture.nativeElement.querySelector('[role=status]')).not.toBeNull();
  });
  it('rejects unsupported decimals and invalid dates before making a request', () => {
    const { fixture, http, form } = setup();
    form.setValue({
      machineId: 7,
      variableName: 'temperature',
      value: 1.12345,
      unitSymbol: 'C',
      recordedAt: 'invalid',
    });
    fixture.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(form.invalid).toBe(true);
    http.expectNone(intelligenceUrl('/operational-readings'));
  });
});

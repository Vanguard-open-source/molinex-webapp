import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { provideTranslateService } from '@ngx-translate/core';
import { intelligenceUrl } from '../../../infrastructure/intelligence-api-endpoint';
import { MachineFilter } from '../../components/machine-filter/machine-filter';
import { OperationalReadings } from './readings';

describe('Reading failures with a selected machine', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());
  it('preserves the machine filter and unsaved measurement across fetch and ingest failures', () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateService({ lang: 'en' }),
      ],
    });
    const fixture = TestBed.createComponent(OperationalReadings);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(intelligenceUrl('/machines')).flush([{ id: 7, code: 'M7', name: 'Husker' }]);
    http.expectOne(intelligenceUrl('/operational-readings')).flush([]);
    const filter = fixture.debugElement.query(By.directive(MachineFilter))
      .componentInstance as MachineFilter;
    const view = fixture.componentInstance as unknown as {
      form: FormGroup;
      load(): void;
      submit(): void;
    };
    const draft = {
      machineId: 7,
      variableName: 'temperature',
      value: 83.25,
      unitSymbol: 'C',
      recordedAt: '2026-11-28T10:00',
    };
    view.form.setValue(draft);
    filter.selectedChange.emit(7);
    const fetch = http.expectOne((r) => r.url === intelligenceUrl('/operational-readings'));
    expect(fetch.request.params.get('machineId')).toBe('7');
    fetch.flush({ detail: 'Unavailable' }, { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();
    expect(filter.selected()).toBe(7);
    expect(view.form.getRawValue()).toEqual(draft);
    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
    view.load();
    const retry = http.expectOne((r) => r.url === intelligenceUrl('/operational-readings'));
    expect(retry.request.params.get('machineId')).toBe('7');
    retry.flush([]);
    view.submit();
    http
      .expectOne(intelligenceUrl('/operational-readings'))
      .flush({ detail: 'Rejected' }, { status: 400, statusText: 'Bad Request' });
    fixture.detectChanges();
    expect(filter.selected()).toBe(7);
    expect(view.form.getRawValue()).toEqual(draft);
    http.expectNone(intelligenceUrl('/operational-readings'));
  });
});

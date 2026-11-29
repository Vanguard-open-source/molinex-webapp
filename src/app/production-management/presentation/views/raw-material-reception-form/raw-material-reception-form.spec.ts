import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { apiUrl } from '../../../../shared/infrastructure/api-url';
import { RawMaterialReceptionForm } from './raw-material-reception-form';

describe('RawMaterialReceptionForm', () => {
  let fixture: ComponentFixture<RawMaterialReceptionForm>;
  let backend: HttpTestingController;
  let destinations: unknown[];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RawMaterialReceptionForm],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateService(),
      ],
    });
    destinations = [];
    vi.spyOn(TestBed.inject(Router), 'navigate').mockImplementation((commands) => {
      destinations.push(commands);
      return Promise.resolve(true);
    });
    backend = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(RawMaterialReceptionForm);
    fixture.detectChanges();
    for (const path of ['/production-batches', '/raw-material-receptions', '/production-records']) {
      backend.expectOne(apiUrl(path)).flush([]);
    }
  });

  const submit = () => {
    const host = fixture.nativeElement as HTMLElement;
    const fill = (name: string, value: string) => {
      const input = host.querySelector<HTMLInputElement>(`input[formControlName="${name}"]`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    fill('supplierName', 'Test supplier');
    fill('originDescription', 'Test origin');
    fill('quantityValue', '12.5');
    fixture.detectChanges();
    host.querySelector('form')!.dispatchEvent(new Event('submit'));
    return backend.expectOne(apiUrl('/raw-material-receptions'));
  };

  it('stays on the form and shows why the server rejected it', () => {
    submit().flush(
      { detail: 'Supplier is not allowed.' },
      { status: 400, statusText: 'Bad Request' },
    );
    fixture.detectChanges();

    expect(destinations).toEqual([]);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Supplier is not allowed.',
    );
  });

  it('leaves only after the server confirms the record', () => {
    const request = submit();
    expect(destinations).toEqual([]);

    request.flush({
      id: 1,
      receivedAt: '2026-11-20T10:00:00Z',
      supplierName: 'Test supplier',
      originDescription: 'Test origin',
      quantityValue: 12.5,
      quantityUnit: 'KILOGRAM',
    });

    expect(destinations).toEqual([['/production/receptions']]);
  });
  it('ignores repeated submission while the first reception request is pending', () => {
    const request = submit();
    (fixture.nativeElement as HTMLElement)
      .querySelector('form')!
      .dispatchEvent(new Event('submit'));
    backend.expectNone(apiUrl('/raw-material-receptions'));
    request.flush({}, { status: 503, statusText: 'Unavailable' });
    expect(destinations).toEqual([]);
    backend.verify();
  });
});

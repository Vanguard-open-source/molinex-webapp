import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { apiUrl } from '../../../../shared/infrastructure/api-url';
import { FormGroup } from '@angular/forms';
import { provideRouter, Router } from '@angular/router';
import { ProductionBatchForm } from './production-batch-form';
describe('batch registration failure', () => {
  it('keeps entered values and does not navigate or retry after API rejection', () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const form = TestBed.runInInjectionContext(() => new ProductionBatchForm()) as unknown as {
      form: FormGroup;
      submit: () => void;
    };
    const http = TestBed.inject(HttpTestingController);
    for (const path of ['/production-batches', '/raw-material-receptions', '/production-records'])
      http.expectOne(apiUrl(path)).flush([]);
    form.form.patchValue({ code: 'DEMO-BATCH-01', receptionId: 7 });
    const before = form.form.getRawValue();
    form.submit();
    http
      .expectOne(apiUrl('/production-batches'))
      .flush({ detail: 'Duplicate code' }, { status: 409, statusText: 'Conflict' });
    expect(form.form.getRawValue()).toEqual(before);
    expect(router.navigate).not.toHaveBeenCalled();
    http.expectNone(apiUrl('/production-batches'));
    http.verify();
  });
});

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  provideRouter,
  UrlTree,
} from '@angular/router';
import { Observable } from 'rxjs';
import { IamStore } from '../application/iam.store';
import { millGuard } from './mill.guard';
import { subscriptionFeatureGuard } from '../../commercial-engagement/infrastructure/subscription-feature.guard';
import { apiUrl } from '../../shared/infrastructure/api-url';
describe('Selected mill and paid feature access', () => {
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: IamStore, useValue: { hasMill: () => false } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('redirects an unselected membership to mill selection', () => {
    expect(
      String(
        TestBed.runInInjectionContext(() =>
          millGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
        ),
      ),
    ).toBe('/iam/mills');
  });
  for (const active of [true, false])
    it(`uses confirmed backend features when active is ${active}`, () => {
      let result: boolean | UrlTree | undefined;
      const request = TestBed.runInInjectionContext(() =>
        subscriptionFeatureGuard(
          { data: { features: ['PRODUCTION_RECORDS'] } } as unknown as ActivatedRouteSnapshot,
          {} as RouterStateSnapshot,
        ),
      ) as Observable<boolean | UrlTree>;
      request.subscribe((value) => (result = value));
      http
        .expectOne(apiUrl('/subscription-access'))
        .flush({ active, features: [{ code: 'PRODUCTION_RECORDS', included: true }] });
      expect(active ? result : String(result)).toBe(active ? true : '/commercial/subscription');
    });
});

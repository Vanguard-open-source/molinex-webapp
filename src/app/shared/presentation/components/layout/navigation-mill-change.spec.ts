import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { IamStore } from '../../../../identity-access-management/application/iam.store';
import { environment } from '../../../../../environments/environment';
import { navigationFor } from './navigation';
import { NavigationAccess } from './navigation-access';

describe('Navigation capabilities after changing mill', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());
  it('hides the old plan immediately, cancels obsolete reads and uses only the new mill response', () => {
    const token = signal<string | null>('mill-7-token'),
      millId = signal<number | null>(7);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: IamStore, useValue: { token, millId } },
      ],
    });
    const access = TestBed.inject(NavigationAccess),
      http = TestBed.inject(HttpTestingController);
    const url = environment.apiBaseUrl + '/subscription-access';
    const paths = () =>
      navigationFor('technician', access.features()).flatMap((group) =>
        group.items.map((item) => item.path),
      );
    expect(paths()).not.toContain('/intelligence/alerts');
    TestBed.tick();
    http
      .expectOne(url)
      .flush({ active: true, features: [{ code: 'ALERTS_AND_RECOMMENDATIONS', included: true }] });
    expect(paths()).toContain('/intelligence/alerts');
    millId.set(8);
    token.set('mill-8-token');
    expect(access.features()).toBeNull();
    expect(paths()).not.toContain('/intelligence/alerts');
    TestBed.tick();
    const obsolete = http.expectOne(url);
    millId.set(9);
    token.set('mill-9-token');
    TestBed.tick();
    expect(obsolete.cancelled).toBe(true);
    http.expectOne(url).flush({
      active: true,
      features: [
        { code: 'ALERTS_AND_RECOMMENDATIONS', included: false },
        { code: 'MAINTENANCE_MANAGEMENT', included: true },
      ],
    });
    expect(paths()).not.toContain('/intelligence/alerts');
    expect(paths()).toContain('/assets/machinery');
    millId.set(10);
    token.set('mill-10-token');
    TestBed.tick();
    http
      .expectOne(url)
      .flush({ detail: 'Unavailable' }, { status: 503, statusText: 'Unavailable' });
    expect(paths()).not.toContain('/assets/machinery');
    expect(paths()).toContain('/iam/mills');
    token.set(null);
    expect(access.features()).toBeNull();
    TestBed.tick();
    http.expectNone(url);
  });
});

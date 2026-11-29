import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, provideRouter } from '@angular/router';
import { Observable } from 'rxjs';
import { signal } from '@angular/core';
import { vi } from 'vitest';
import { IamStore } from '../../identity-access-management/application/iam.store';
import { intelligenceUrl } from './intelligence-api-endpoint';
import { IntelligenceFeatureAccess } from './intelligence-feature-access';
import { intelligenceFeatureGuard } from './intelligence-feature.guard';

describe('Intelligence route capabilities', () => {
  let http: HttpTestingController;
  const session = {
    hasRole: vi.fn(() => true),
    homeRoute: () => '/assets/machinery',
    notice: signal<string | null>(null),
    signOut: vi.fn(),
  };
  beforeEach(() => {
    session.hasRole.mockReturnValue(true);
    session.notice.set(null);
    session.signOut.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: IamStore, useValue: session },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  const run = () =>
    TestBed.runInInjectionContext(() =>
      intelligenceFeatureGuard(
        { data: { features: ['OPERATIONAL_DASHBOARD'] } } as unknown as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    );
  it('opens a route only when the backend publishes its active plan capability', () => {
    let allowed: unknown;
    (run() as Observable<unknown>).subscribe((result) => (allowed = result));
    http
      .expectOne(intelligenceUrl('/subscription-access'))
      .flush({ active: true, features: [{ code: 'OPERATIONAL_DASHBOARD', included: true }] });
    expect(allowed).toBe(true);
  });
  it('does not grant a capability just because it is listed but excluded', () => {
    let allowed: unknown;
    (run() as Observable<unknown>).subscribe((result) => (allowed = result));
    http
      .expectOne(intelligenceUrl('/subscription-access'))
      .flush({ active: true, features: [{ code: 'OPERATIONAL_DASHBOARD', included: false }] });
    expect(allowed).not.toBe(true);
    expect(TestBed.inject(IntelligenceFeatureAccess).includes('OPERATIONAL_DASHBOARD')).toBe(false);
  });
  it('denies a staff role before querying protected plan data', () => {
    session.hasRole.mockReturnValue(false);
    expect(run()).not.toBe(true);
    http.expectNone(intelligenceUrl('/subscription-access'));
  });
  it('clears previous capabilities while reloading and signs out when the server rejects the token', () => {
    (run() as Observable<unknown>).subscribe();
    http
      .expectOne(intelligenceUrl('/subscription-access'))
      .flush({ active: true, features: [{ code: 'OPERATIONAL_DASHBOARD', included: true }] });
    const access = TestBed.inject(IntelligenceFeatureAccess);
    expect(access.includes('OPERATIONAL_DASHBOARD')).toBe(true);
    (run() as Observable<unknown>).subscribe();
    expect(access.includes('OPERATIONAL_DASHBOARD')).toBe(false);
    http
      .expectOne(intelligenceUrl('/subscription-access'))
      .flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(session.signOut).toHaveBeenCalledTimes(1);
  });
});

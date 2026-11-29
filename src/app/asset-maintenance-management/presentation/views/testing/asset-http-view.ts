import { Type } from '@angular/core';
import { vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { environment } from '../../../../../environments/environment';
import { SessionCoordinator } from '../../../../shared/application/session-coordinator';

export const assetUrl = (path: string) => environment.apiBaseUrl + path;
export function setupAssetHttpView<T>(component: Type<T>, query: Record<string, string> = {}) {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      provideRouter([]),
      provideTranslateService({ lang: 'en' }),
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { queryParamMap: convertToParamMap(query) } },
      },
    ],
  });
  const principal = TestBed.inject(SessionCoordinator);
  principal.setPrincipal({ id: 4, displayName: 'Technician' });
  const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  const http = TestBed.inject(HttpTestingController);
  http
    .expectOne(assetUrl('/machines'))
    .flush([
      {
        id: 7,
        code: 'M7',
        name: 'Husker',
        model: 'HX',
        status: 'OPERATIONAL',
        statusChangedAt: '2026-11-28T10:00:00Z',
      },
    ]);
  fixture.detectChanges();
  return { fixture, http, principal, navigate };
}

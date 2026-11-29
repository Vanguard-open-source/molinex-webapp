import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { signal } from '@angular/core';
import { intelligenceUrl } from '../../infrastructure/intelligence-api-endpoint';
import { IntelligenceFeatureAccess } from '../../infrastructure/intelligence-feature-access';
import { AlertList } from './alerts/alerts';
import { MaintenanceRecommendations } from './recommendations/recommendations';

describe('Alert and recommendation presentation', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());
  it('labels a closed alert by its source anomaly even when context has no matching measurement', () => {
    TestBed.configureTestingModule({
      imports: [AlertList],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateService({ lang: 'en' }),
      ],
    });
    const fixture = TestBed.createComponent(AlertList);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(intelligenceUrl('/machines')).flush([]);
    http
      .expectOne(intelligenceUrl('/alerts'))
      .flush([
        {
          id: 1,
          anomalyId: 2,
          priority: 'HIGH',
          status: 'CLOSED',
          generatedAt: '2026-11-28T10:00:00Z',
        },
      ]);
    http.expectOne(intelligenceUrl('/operational-anomalies')).flush([]);
    fixture.detectChanges();
    const row = fixture.nativeElement.querySelector('tbody tr');
    expect(row.textContent).toContain('#2');
    expect(row.textContent).toContain('CLOSED');
    expect(row.querySelector('button')).toBeNull();
    expect(row.textContent).not.toContain('undefined');
  });
  it('offers corrective maintenance only with confirmed capability and carries both source references', () => {
    const available = signal(false);
    TestBed.configureTestingModule({
      imports: [MaintenanceRecommendations],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideTranslateService({ lang: 'en' }),
        { provide: IntelligenceFeatureAccess, useValue: { includes: () => available() } },
      ],
    });
    const fixture = TestBed.createComponent(MaintenanceRecommendations);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(intelligenceUrl('/machines')).flush([{ id: 7, code: 'M-7', name: 'Husker' }]);
    http
      .expectOne(intelligenceUrl('/maintenance-recommendations'))
      .flush([
        {
          machineId: 7,
          anomalyId: 2,
          variableName: 'temperature',
          suggestedAction: 'Inspect cooling',
          priority: 'HIGH',
        },
      ]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('a')).toBeNull();
    available.set(true);
    fixture.detectChanges();
    const link = fixture.nativeElement.querySelector('a');
    expect(link.getAttribute('href')).toContain('/assets/maintenance/corrective/new');
    expect(link.getAttribute('href')).toContain('machineId=7');
    expect(link.getAttribute('href')).toContain('anomalyId=2');
    expect(fixture.nativeElement.textContent).toContain('Inspect cooling');
  });
});

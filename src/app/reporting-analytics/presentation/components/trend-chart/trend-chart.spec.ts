import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { toOperationalTrend } from '../../../infrastructure/operational-trend-assembler';
import { TrendChart } from './trend-chart';

describe('trend chart series', () => {
  it('keeps the API unit and visits observations in chronological order', () => {
    TestBed.configureTestingModule({
      imports: [TrendChart],
      providers: [provideTranslateService({ lang: 'en' })],
    });
    const trend = toOperationalTrend({
      indicator: 'processed-weight',
      unit: 'kg',
      points: [
        { recordedAt: '2026-11-20T17:00:00Z', value: 15 },
        { recordedAt: '2026-11-20T08:00:00-05:00', value: 8 },
      ],
    });
    const fixture = TestBed.createComponent(TrendChart);
    fixture.componentRef.setInput('points', trend.points);
    fixture.componentRef.setInput('unit', trend.unit);
    fixture.componentRef.setInput('label', 'Processed weight');
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const chart = element.querySelector('svg')!;
    const tooltip = () => element.querySelector('[role="status"] strong')?.textContent?.trim();

    chart.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(tooltip()).toBe('8 kg');

    chart.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(tooltip()).toBe('15 kg');
  });
});

import { DecimalPipe } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { LocalDatePipe } from '../../../../shared/presentation/pipes/local-date.pipe';
import { TrendPoint } from '../../../domain/model/operational-trend';
import { nearestIndex, niceTicks } from '../../utils/chart-scale';

const HEIGHT = 260;
const MARGIN = { top: 16, right: 20, bottom: 28, left: 64 };
const DEFAULT_WIDTH = 640;

/**
 * One series over time. It is drawn at the size of its container, so text stays readable on
 * narrow screens. The pointer or the arrow keys select a point; the page also offers a table.
 */
@Component({
  selector: 'app-trend-chart',
  imports: [DecimalPipe, LocalDatePipe],
  templateUrl: './trend-chart.html',
  styleUrl: './trend-chart.css',
})
export class TrendChart {
  readonly points = input.required<TrendPoint[]>();
  readonly unit = input('');
  readonly label = input.required<string>();

  private readonly frame = viewChild.required<ElementRef<HTMLElement>>('frame');
  protected readonly height = HEIGHT;
  protected readonly margin = MARGIN;
  protected readonly width = signal(DEFAULT_WIDTH);
  protected readonly active = linkedSignal<TrendPoint[], number | null>({
    source: this.points,
    computation: () => null,
  });

  readonly #ticks = computed(() => {
    const values = this.points().map((point) => point.value);
    return values.length ? niceTicks(Math.min(...values), Math.max(...values)) : [0, 1];
  });

  readonly #xPositions = computed(() => {
    const times = this.points().map((point) => point.recordedAt.getTime());
    const first = Math.min(...times);
    const span = Math.max(...times) - first;
    const plotWidth = this.width() - MARGIN.left - MARGIN.right;
    return times.map(
      (time) => MARGIN.left + (span === 0 ? plotWidth / 2 : ((time - first) / span) * plotWidth),
    );
  });

  protected readonly gridLines = computed(() =>
    this.#ticks().map((value) => ({ value, y: this.#y(value) })),
  );

  protected readonly marks = computed(() => {
    const x = this.#xPositions();
    return this.points().map((point, index) => ({
      ...point,
      x: x[index],
      y: this.#y(point.value),
    }));
  });

  protected readonly path = computed(() =>
    this.marks()
      .map((mark, index) => `${index ? 'L' : 'M'}${mark.x.toFixed(1)},${mark.y.toFixed(1)}`)
      .join(' '),
  );

  protected readonly selected = computed(() => {
    const index = this.active();
    return index === null ? null : (this.marks()[index] ?? null);
  });

  /** Dots are drawn only while they stay apart from each other. */
  protected readonly showsDots = computed(() => this.marks().length <= 40);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(([entry]) => {
        if (entry.contentRect.width > 0) this.width.set(entry.contentRect.width);
      });
      observer.observe(this.frame().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected point(event: PointerEvent): void {
    const bounds = (event.currentTarget as Element).getBoundingClientRect();
    this.active.set(nearestIndex(this.#xPositions(), event.clientX - bounds.left));
  }

  protected step(event: Event, offset: number): void {
    event.preventDefault();
    const last = this.points().length - 1;
    const current = this.active() ?? (offset > 0 ? -1 : last + 1);
    this.active.set(Math.min(last, Math.max(0, current + offset)));
  }

  #y(value: number): number {
    const ticks = this.#ticks();
    const low = ticks[0];
    const high = ticks[ticks.length - 1];
    const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
    return MARGIN.top + plotHeight - ((value - low) / (high - low)) * plotHeight;
  }
}

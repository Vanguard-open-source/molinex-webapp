/** Round tick values that cover the data, so the axis reads in clean steps. */
export function niceTicks(minimum: number, maximum: number, count = 4): number[] {
  const low = minimum === maximum ? minimum - 1 : minimum;
  const high = minimum === maximum ? maximum + 1 : maximum;
  const rough = (high - low) / count;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((factor) => factor * magnitude).find((s) => s >= rough)!;
  const first = Math.floor(low / step);
  const last = Math.ceil(high / step);
  return Array.from({ length: last - first + 1 }, (_, index) =>
    Number(((first + index) * step).toPrecision(12)),
  );
}

/** Index of the position closest to the pointer. */
export function nearestIndex(positions: readonly number[], x: number): number {
  return positions.reduce(
    (best, position, index) =>
      Math.abs(position - x) < Math.abs(positions[best] - x) ? index : best,
    0,
  );
}

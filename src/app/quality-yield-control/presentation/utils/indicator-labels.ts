/** The API writes these explanations in English only; known ones are translated here. */
const KNOWN_REASONS: Record<string, string> = {
  'No observations for the requested dataset': 'quality-reasons.no-observations',
  'Positive base weight is missing': 'quality-reasons.missing-base-weight',
  'Distinct milled output and paddy input weights are not available':
    'quality-reasons.missing-yield-weights',
  'No quality results for this batch': 'quality-reasons.no-batch-results',
};

/** Translation key of a known explanation, or the text itself, which translate leaves as is. */
export const reasonKey = (reason: string | null): string =>
  reason ? (KNOWN_REASONS[reason] ?? reason) : 'quality-reasons.unknown';

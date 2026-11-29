import { QualityAssessment } from './quality-assessment.entity';

/** Whole and broken grain measurements recorded for a batch. */
export interface RiceComposition {
  batchId: number;
  available: boolean;
  /** Explanation sent by the API when there is nothing to show. */
  reason: string | null;
  assessments: QualityAssessment[];
}

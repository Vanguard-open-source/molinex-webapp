import { HttpParams } from '@angular/common/http';
import { ProductionBatchReference } from '../domain/model/production-batch-reference';
import { RiceComposition } from '../domain/model/rice-composition';
import { YieldIndicator, YieldIndicatorQuery } from '../domain/model/yield-indicator';
import { toRiceComposition, toYieldIndicators } from './quality-insights-assembler';
import { IndicatorSetResource, RiceCompositionResource } from './quality-insights.response';

import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BaseApi } from '../../shared/infrastructure/base-api';
import { ProductionRecordReference } from '../domain/model/production-record-reference';
import { QualityAssessment } from '../domain/model/quality-assessment.entity';
import { WasteRecord } from '../domain/model/waste-record.entity';
import { QualityAssessmentsApiEndpoint } from './quality-assessments-api-endpoint';
import { ProductionRecordReferenceResource } from './quality-assessments.response';
import { WasteRecordsApiEndpoint } from './waste-records-api-endpoint';

@Injectable({ providedIn: 'root' })
export class QualityControlApi extends BaseApi {
  readonly #qualityAssessmentsEndpoint = new QualityAssessmentsApiEndpoint(this.http);
  readonly #wasteRecordsEndpoint = new WasteRecordsApiEndpoint(this.http);

  getQualityAssessments(): Observable<QualityAssessment[]> {
    return this.#qualityAssessmentsEndpoint.getAll();
  }

  createQualityAssessment(assessment: QualityAssessment): Observable<QualityAssessment> {
    return this.#qualityAssessmentsEndpoint.create(assessment);
  }

  getWasteRecords(): Observable<WasteRecord[]> {
    return this.#wasteRecordsEndpoint.getAll();
  }

  createWasteRecord(wasteRecord: WasteRecord): Observable<WasteRecord> {
    return this.#wasteRecordsEndpoint.create(wasteRecord);
  }

  getProductionRecordReferences(): Observable<ProductionRecordReference[]> {
    const endpoint = `${environment.apiBaseUrl}${environment.productionRecordsEndpointPath}`;
    return this.http.get<ProductionRecordReferenceResource[]>(endpoint).pipe(
      map((resources) =>
        resources.map((resource) => ({
          id: resource.id,
          batchId: resource.batchId,
          processName: resource.processName,
          processedWeightValue: resource.processedWeightValue,
          processedWeightUnit: resource.processedWeightUnit,
          startedAt: new Date(resource.startedAt),
        })),
      ),
    );
  }

  getProductionBatchReferences(): Observable<ProductionBatchReference[]> {
    const endpoint = `${environment.apiBaseUrl}${environment.productionBatchesEndpointPath}`;
    return this.http.get<ProductionBatchReference[]>(endpoint).pipe(
      map((batches) => batches.map(({ id, code }) => ({ id, code }))),
    );
  }

  getRiceComposition(batchId: number): Observable<RiceComposition> {
    const endpoint = `${environment.apiBaseUrl}${environment.riceCompositionEndpointPath}`;
    return this.http
      .get<RiceCompositionResource>(endpoint, { params: new HttpParams().set('batchId', batchId) })
      .pipe(map(toRiceComposition));
  }

  getYieldIndicators(query: YieldIndicatorQuery): Observable<YieldIndicator[]> {
    const endpoint = `${environment.apiBaseUrl}${environment.yieldIndicatorsEndpointPath}`;
    let params = new HttpParams();
    if (query.from !== null) params = params.set('from', query.from);
    if (query.to !== null) params = params.set('to', query.to);
    if (query.productionRecordId !== null) {
      params = params.set('productionRecordId', query.productionRecordId);
    }
    return this.http.get<IndicatorSetResource>(endpoint, { params }).pipe(map(toYieldIndicators));
  }
}

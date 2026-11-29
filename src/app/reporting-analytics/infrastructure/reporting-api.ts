import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BaseApi } from '../../shared/infrastructure/base-api';
import { OperationalSummary } from '../domain/model/operational-summary';
import { OperationalTrend, TrendQuery } from '../domain/model/operational-trend';
import { Report, ReportCategory } from '../domain/model/report';
import { ReportPeriod } from '../domain/model/report-period';
import { toOperationalTrend } from './operational-trend-assembler';
import { OperationalTrendResource } from './reporting.response';

@Injectable({ providedIn: 'root' })
export class ReportingApi extends BaseApi {
  readonly #baseUrl = `${environment.apiBaseUrl}${environment.reportsEndpointPath}`;

  getSummary(period: ReportPeriod): Observable<OperationalSummary> {
    return this.#get<OperationalSummary>('summary', this.#periodParams(period));
  }

  getReport(category: ReportCategory, period: ReportPeriod): Observable<Report> {
    return this.#get<Report>(category, this.#periodParams(period));
  }

  getTrend(period: ReportPeriod, query: TrendQuery): Observable<OperationalTrend> {
    let params = this.#periodParams(period).set('indicator', query.indicator);
    if (query.unit !== null) params = params.set('unit', query.unit);
    return this.#get<OperationalTrendResource>('trends', params).pipe(map(toOperationalTrend));
  }

  #periodParams(period: ReportPeriod): HttpParams {
    return new HttpParams().set('start', period.start).set('end', period.end);
  }

  #get<T>(resource: string, params: HttpParams): Observable<T> {
    return this.http.get<T>(`${this.#baseUrl}/${resource}`, { params });
  }
}

import { HttpErrorResponse } from '@angular/common/http';
import { catchError, of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CatalogPlan } from '../domain/model/catalog-plan';
import { CurrentSubscription } from '../domain/model/current-subscription';
import { Injectable } from '@angular/core';
import { BaseApi } from '../../shared/infrastructure/base-api';
import { SubmitCommercialInquiryCommand } from '../domain/model/submit-commercial-inquiry.command';
import { CommercialInquiriesApiEndpoint } from './commercial-inquiries-api-endpoint';
@Injectable({ providedIn: 'root' })
export class CommercialApi extends BaseApi {
  readonly #inquiries = new CommercialInquiriesApiEndpoint(this.http);
  getPlans(language: string) {
    return this.http.get<CatalogPlan[]>(`${environment.apiBaseUrl}/plans`, {
      headers: { 'Accept-Language': language },
    });
  }

  getCurrentSubscription(language: string) {
    return this.http
      .get<CurrentSubscription>(`${environment.apiBaseUrl}/subscriptions/current`, {
        headers: { 'Accept-Language': language },
      })
      .pipe(
        catchError((error: unknown) =>
          error instanceof HttpErrorResponse && error.status === 404
            ? of(null)
            : throwError(() => error),
        ),
      );
  }

  submit(command: SubmitCommercialInquiryCommand) {
    return this.#inquiries.submit(command);
  }
}

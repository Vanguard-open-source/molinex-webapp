import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { BaseApiEndpoint } from '../../shared/infrastructure/base-api-endpoint';
import { WasteRecord } from '../domain/model/waste-record.entity';
import { WasteRecordAssembler } from './waste-record-assembler';
import { WasteRecordResource, WasteRecordsResponse } from './waste-records.response';

export class WasteRecordsApiEndpoint extends BaseApiEndpoint<
  WasteRecord,
  WasteRecordResource,
  WasteRecordsResponse,
  WasteRecordAssembler
> {
  constructor(http: HttpClient) {
    super(
      http,
      `${environment.apiBaseUrl}${environment.wasteRecordsEndpointPath}`,
      new WasteRecordAssembler(),
    );
  }

  /** The server calculates the percentage; it is only read. */
  protected override toRequestBody(entity: WasteRecord): object {
    const {
      id: _id,
      percentage: _percentage,
      ...body
    } = this.assembler.toResourceFromEntity(entity);
    return body;
  }
}

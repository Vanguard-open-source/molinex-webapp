import { HttpClient } from '@angular/common/http';

import { IntelligenceApiEndpoint, intelligenceUrl } from './intelligence-api-endpoint';
import { OperationalReading } from '../domain/model/operational-reading.entity';
import { OperationalReadingAssembler } from './operational-reading-assembler';
import {
  OperationalReadingResource,
  OperationalReadingsResponse,
} from './operational-readings.response';

export class OperationalReadingsApiEndpoint extends IntelligenceApiEndpoint<
  OperationalReading,
  OperationalReadingResource,
  OperationalReadingsResponse,
  OperationalReadingAssembler
> {
  constructor(http: HttpClient) {
    super(http, intelligenceUrl('/operational-readings'), new OperationalReadingAssembler());
  }
  protected override toRequestBody(entity: OperationalReading): object {
    const { id, ...reading } = this.assembler.toResourceFromEntity(entity);
    return reading;
  }
}

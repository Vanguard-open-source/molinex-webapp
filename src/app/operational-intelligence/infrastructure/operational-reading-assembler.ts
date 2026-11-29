import { BaseAssembler } from '../../shared/infrastructure/base-assembler';
import { OperationalReading } from '../domain/model/operational-reading.entity';
import {
  OperationalReadingResource,
  OperationalReadingsResponse,
} from './operational-readings.response';

export class OperationalReadingAssembler implements BaseAssembler<
  OperationalReading,
  OperationalReadingResource,
  OperationalReadingsResponse
> {
  toEntitiesFromResponse(response: OperationalReadingsResponse): OperationalReading[] {
    return response.operationalReadings.map((resource) => this.toEntityFromResource(resource));
  }

  toEntityFromResource(resource: OperationalReadingResource): OperationalReading {
    return new OperationalReading({ ...resource, recordedAt: new Date(resource.recordedAt) });
  }

  toResourceFromEntity(entity: OperationalReading): OperationalReadingResource {
    return {
      id: entity.id,
      machineId: entity.machineId,
      variableName: entity.variableName,
      value: entity.value,
      unitSymbol: entity.unitSymbol,
      recordedAt: entity.recordedAt.toISOString(),
    };
  }
}

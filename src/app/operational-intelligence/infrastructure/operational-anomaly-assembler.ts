import { BaseAssembler } from '../../shared/infrastructure/base-assembler';
import { OperationalAnomaly } from '../domain/model/operational-anomaly.entity';
import {
  OperationalAnomaliesResponse,
  OperationalAnomalyResource,
} from './operational-anomalies.response';

export class OperationalAnomalyAssembler implements BaseAssembler<
  OperationalAnomaly,
  OperationalAnomalyResource,
  OperationalAnomaliesResponse
> {
  toEntitiesFromResponse(response: OperationalAnomaliesResponse): OperationalAnomaly[] {
    return response.operationalAnomalies.map((resource) => this.toEntityFromResource(resource));
  }

  toEntityFromResource(resource: OperationalAnomalyResource): OperationalAnomaly {
    return new OperationalAnomaly({ ...resource, detectedAt: new Date(resource.detectedAt) });
  }

  toResourceFromEntity(entity: OperationalAnomaly): OperationalAnomalyResource {
    return {
      id: entity.id,
      readingId: entity.readingId,
      variableName: entity.variableName,
      measuredValue: entity.measuredValue,
      unitSymbol: entity.unitSymbol,
      minimumValue: entity.minimumValue,
      maximumValue: entity.maximumValue,
      detectedAt: entity.detectedAt.toISOString(),
      status: entity.status,
      priority: entity.priority,
      recommendation: entity.recommendation,
    };
  }
}

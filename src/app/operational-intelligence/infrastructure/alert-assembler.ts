import { BaseAssembler } from '../../shared/infrastructure/base-assembler';
import { Alert } from '../domain/model/alert.entity';
import { AlertResource, AlertsResponse } from './alerts.response';

export class AlertAssembler implements BaseAssembler<Alert, AlertResource, AlertsResponse> {
  toEntitiesFromResponse(response: AlertsResponse): Alert[] {
    return response.alerts.map((resource) => this.toEntityFromResource(resource));
  }

  toEntityFromResource(resource: AlertResource): Alert {
    return new Alert({ ...resource, generatedAt: new Date(resource.generatedAt) });
  }

  toResourceFromEntity(entity: Alert): AlertResource {
    return {
      id: entity.id,
      anomalyId: entity.anomalyId,
      priority: entity.priority,
      status: entity.status,
      generatedAt: entity.generatedAt.toISOString(),
    };
  }
}

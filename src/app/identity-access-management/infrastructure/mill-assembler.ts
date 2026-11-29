import { Mill } from '../domain/model/mill.entity';
import { MillResource } from './mills.response';
import { readRole } from './iam-contracts';
export class MillAssembler {
  toEntityFromResource(resource: MillResource): Mill {
    const role = readRole(resource.role);
    if (!role) throw new Error('Missing membership role');
    return new Mill(resource.id, resource.name, resource.companyName, role, resource.status);
  }
}

import { User } from '../domain/model/user.entity';
import { UserResource } from './users.response';
import { readRole } from './iam-contracts';
export class UserAssembler {
  toEntityFromResource(resource: UserResource): User {
    const role = readRole(resource.role);
    return new User(
      resource.id,
      resource.email,
      resource.fullName,
      role ? [role] : [],
      resource.status,
      resource.millId,
    );
  }
}

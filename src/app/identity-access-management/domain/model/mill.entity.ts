import { BaseEntity } from '../../../shared/domain/model/base-entity';
import { Role } from './role';

/** A rice mill the account belongs to, with the role it holds there. */
export class Mill implements BaseEntity<number> {
  constructor(
    public id: number,
    readonly name: string,
    readonly companyName: string,
    readonly role: Role,
    readonly status: 'ACTIVE' | 'INACTIVE',
  ) {}
}

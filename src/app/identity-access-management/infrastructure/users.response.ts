import { BaseResource, BaseResponse } from '../../shared/infrastructure/base-response';
import { AccountStatus } from '../domain/model/account-status';

export interface UsersResponse extends BaseResponse {
  users: UserResource[];
}

export interface UserResource extends BaseResource<number> {
  email: string;
  fullName: string;
  role: string | null;
  status: AccountStatus;
  millId: number | null;
}

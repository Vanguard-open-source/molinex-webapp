import { BaseResource, BaseResponse } from '../../shared/infrastructure/base-response';

export interface MillsResponse extends BaseResponse {
  mills: MillResource[];
}

export interface MillResource extends BaseResource<number> {
  name: string;
  companyName: string;
  role: string;
  status: 'ACTIVE' | 'INACTIVE';
}

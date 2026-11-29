import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { IamStore } from '../application/iam.store';
export const millGuard: CanActivateFn = () =>
  inject(IamStore).hasMill() || inject(Router).createUrlTree(['/iam/mills']);

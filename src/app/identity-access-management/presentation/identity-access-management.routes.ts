import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Routes } from '@angular/router';
import { iamGuard } from '../infrastructure/iam.guard';
import { roleGuard } from '../infrastructure/role.guard';
export const identityAccessManagementRoutes: Routes = [
  {
    path: 'register',
    loadComponent: () => import('./views/register-mill/register-mill').then((m) => m.RegisterMill),
  },
  {
    path: 'team',
    title: () => inject(TranslateService).instant('iam.users-title'),
    canActivate: [iamGuard, roleGuard],
    data: { roles: ['administrator'] },
    loadComponent: () => import('./views/user-list/user-list').then((m) => m.UserList),
  },
  {
    path: 'mills',
    title: () => inject(TranslateService).instant('iam.mills-title'),
    canActivate: [iamGuard],
    loadComponent: () => import('./views/mill-list/mill-list').then((m) => m.MillList),
  },
  {
    path: 'profile',
    title: () => inject(TranslateService).instant('iam.profile-title'),
    canActivate: [iamGuard],
    loadComponent: () => import('./views/profile/profile').then((m) => m.Profile),
  },
  {
    path: 'sign-in',
    title: () => inject(TranslateService).instant('iam.sign-in'),
    loadComponent: () => import('./views/sign-in/sign-in').then((module) => module.SignIn),
  },
  {
    path: 'users',
    title: () => inject(TranslateService).instant('iam.users-title'),
    canActivate: [iamGuard, roleGuard],
    data: { roles: ['administrator'] },
    loadComponent: () => import('./views/sign-up/sign-up').then((module) => module.SignUp),
  },
];

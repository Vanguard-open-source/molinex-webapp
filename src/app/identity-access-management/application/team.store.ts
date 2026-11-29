import { computed, inject, Injectable, signal } from '@angular/core';
import { defer, Observable, throwError } from 'rxjs';
import { ApiError } from '../../shared/infrastructure/api-error';
import { RegisterUserCommand } from '../domain/model/register-user.command';
import { Role } from '../domain/model/role';
import { User } from '../domain/model/user.entity';
import { TeamMillsApi } from '../infrastructure/team-mills-api';
import { IamStore } from './iam.store';
import { IdentityRequestState } from './identity-request-state';
export type TeamOperation = 'load' | 'register' | 'change-role' | 'grant' | 'revoke';
@Injectable({ providedIn: 'root' })
export class TeamStore {
  readonly #api = inject(TeamMillsApi);
  readonly #iam = inject(IamStore);
  readonly #users = signal<User[]>([]);
  readonly users = this.#users.asReadonly();
  readonly loaded = signal(false);
  readonly state = new IdentityRequestState<TeamOperation>();
  readonly count = computed(() => this.users().length);
  load() {
    this.state.run(
      'load',
      this.#authorized(() => this.#api.getUsers()),
      (users) => {
        this.#users.set(users);
        this.loaded.set(true);
      },
    );
  }
  register(command: RegisterUserCommand) {
    return this.state.track(
      'register',
      this.#authorized(() => this.#api.registerUser(command, this.#iam.token() ?? '')),
      () => this.load(),
    );
  }
  changeRole(id: number, role: Role) {
    return this.state.track(
      'change-role',
      this.#authorized(() => this.#api.changeRole(id, role)),
      () => this.load(),
    );
  }
  grant(email: string, role: Role) {
    return this.state.track(
      'grant',
      this.#authorized(() => this.#api.grantMembership(email, role)),
      () => this.load(),
    );
  }
  revoke(id: number) {
    return this.state.track(
      'revoke',
      this.#authorized(() => this.#api.revokeMembership(id)),
      () => this.load(),
    );
  }
  #authorized<T>(source: () => Observable<T>) {
    return defer(() => {
      if (this.#iam.hasRole('administrator')) return source();
      this.#users.set([]);
      this.loaded.set(false);
      return throwError(() => new ApiError('Administrator permission required', 403));
    });
  }
}

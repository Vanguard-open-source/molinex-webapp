import { inject, Injectable, signal } from '@angular/core';
import { CreateMillCommand } from '../domain/model/create-mill.command';
import { Mill } from '../domain/model/mill.entity';
import { TeamMillsApi } from '../infrastructure/team-mills-api';
import { IdentityRequestState } from './identity-request-state';
@Injectable({ providedIn: 'root' })
export class MillsStore {
  readonly #api = inject(TeamMillsApi);
  readonly #mills = signal<Mill[]>([]);
  readonly mills = this.#mills.asReadonly();
  readonly state = new IdentityRequestState<'load' | 'create'>();
  load() {
    this.state.run('load', this.#api.getMills(), (mills) => this.#mills.set(mills));
  }
  create(command: CreateMillCommand) {
    return this.state.track('create', this.#api.createMill(command), () => this.load());
  }
}

import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, throwError } from 'rxjs';
import { toApiError } from '../../shared/infrastructure/api-error';
import { Role } from '../domain/model/role';
import { RegisterUserCommand } from '../domain/model/register-user.command';
import { CreateMillCommand } from '../domain/model/create-mill.command';
import { AuthenticatedSession } from '../domain/model/authenticated-session';
import { User } from '../domain/model/user.entity';
import { UserResource } from './users.response';
import { MillResource } from './mills.response';
import { UserAssembler } from './user-assembler';
import { MillAssembler } from './mill-assembler';
import { iamUrl, readRole, writeRole } from './iam-contracts';
const fail = (error: unknown) => throwError(() => toApiError(error));
@Injectable({ providedIn: 'root' })
export class TeamMillsApi {
  readonly #http = inject(HttpClient);
  readonly #users = new UserAssembler();
  readonly #mills = new MillAssembler();
  getUsers() {
    return this.#http.get<UserResource[]>(iamUrl('/users')).pipe(
      map((rows) => rows.map((row) => this.#users.toEntityFromResource(row))),
      catchError(fail),
    );
  }
  registerUser(command: RegisterUserCommand, token: string) {
    return this.#http
      .post<UserResource>(
        iamUrl('/users'),
        {
          ...command,
          email: command.email.trim(),
          fullName: command.fullName.trim(),
          role: writeRole(command.role),
        },
        { headers: { Authorization: 'Bearer ' + token } },
      )
      .pipe(
        map((row) => this.#users.toEntityFromResource(row)),
        catchError(fail),
      );
  }
  changeRole(id: number, role: Role) {
    return this.#http
      .put<UserResource>(iamUrl('/users/' + id + '/role'), { role: writeRole(role) })
      .pipe(
        map((row) => this.#users.toEntityFromResource(row)),
        catchError(fail),
      );
  }
  grantMembership(email: string, role: Role) {
    return this.#http
      .post<unknown>(iamUrl('/memberships'), { email: email.trim(), role: writeRole(role) })
      .pipe(catchError(fail));
  }
  revokeMembership(id: number) {
    return this.#http.delete<unknown>(iamUrl('/memberships/' + id)).pipe(catchError(fail));
  }
  getMills() {
    return this.#http.get<MillResource[]>(iamUrl('/mills')).pipe(
      map((rows) => rows.map((row) => this.#mills.toEntityFromResource(row))),
      catchError(fail),
    );
  }
  createMill(command: CreateMillCommand) {
    return this.#http
      .post<MillResource>(iamUrl('/mills'), {
        name: command.name.trim(),
        companyName: command.companyName.trim(),
      })
      .pipe(
        map((row) => this.#mills.toEntityFromResource(row)),
        catchError(fail),
      );
  }
  getOwnProfile() {
    return this.#http.get<UserResource>(iamUrl('/users/me')).pipe(
      map((row) => this.#users.toEntityFromResource(row)),
      catchError(fail),
    );
  }
  updateOwnProfile(fullName: string) {
    return this.#http.put<UserResource>(iamUrl('/users/me'), { fullName: fullName.trim() }).pipe(
      map((row) => this.#users.toEntityFromResource(row)),
      catchError(fail),
    );
  }
  /** Consumer bridge for changing mill, without replacing the team's sign-in implementation. */
  selectMill(email: string, password: string, millId: number) {
    return this.#http
      .post<{
        id: number;
        email: string;
        role: string | null;
        token: string;
        millId: number | null;
      }>(iamUrl('/tokens'), { email, password, millId }, { observe: 'response' })
      .pipe(
        map((response): AuthenticatedSession => {
          const body = response.body;
          const role = body ? readRole(body.role) : null;
          if (
            response.status !== 201 ||
            !body ||
            !role ||
            body.millId !== millId ||
            !body.token ||
            !Number.isSafeInteger(body.id) ||
            body.id <= 0
          )
            throw new Error('Scoped session was not confirmed');
          return {
            token: body.token,
            user: new User(body.id, body.email, '', [role]),
            millId: body.millId,
          };
        }),
        catchError(fail),
      );
  }
}

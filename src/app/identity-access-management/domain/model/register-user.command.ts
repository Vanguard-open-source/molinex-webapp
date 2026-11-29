import { Role } from './role';

/** Staff account created by an administrator in the selected mill. */
export interface RegisterUserCommand {
  readonly email: string;
  readonly password: string;
  readonly fullName: string;
  readonly role: Role;
}

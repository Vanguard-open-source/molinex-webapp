import { environment } from '../../../environments/environment';
import { isRole, Role } from '../domain/model/role';
export const iamUrl = (path: string) => environment.apiBaseUrl.replace(/\/$/, '') + path;
/** Backend enums are uppercase; the existing session and guards use lowercase roles. */
export function readRole(value: string | null): Role | null {
  if (value === null) return null;
  const role = value.toLowerCase();
  if (!isRole(role)) throw new Error('Unknown membership role');
  return role;
}
export const writeRole = (role: Role) => role.toUpperCase();

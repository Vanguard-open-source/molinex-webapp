import { AuthenticatedSession } from '../domain/model/authenticated-session';
import { SignInCommand } from '../domain/model/sign-in.command';
import { User } from '../domain/model/user.entity';
import { SignInResponse } from './sign-in.response';
import { readRole } from './iam-contracts';
export class SignInAssembler {
  toRequest(command: SignInCommand): SignInCommand {
    if (
      command.millId !== undefined &&
      (!Number.isSafeInteger(command.millId) || command.millId <= 0)
    )
      throw new Error('Invalid mill');
    return {
      email: command.email.trim(),
      password: command.password,
      ...(command.millId === undefined ? {} : { millId: command.millId }),
    };
  }
  toSession(response: SignInResponse): AuthenticatedSession {
    if (
      !response ||
      !Number.isSafeInteger(response.id) ||
      response.id <= 0 ||
      typeof response.email !== 'string' ||
      !response.email.trim() ||
      typeof response.token !== 'string' ||
      !response.token.trim()
    )
      throw new Error('Invalid token response');
    const role = readRole(response.role);
    const millId = response.millId ?? null;
    if (millId !== null && (!Number.isSafeInteger(millId) || millId <= 0 || role === null))
      throw new Error('Invalid mill scope');
    return {
      user: new User(response.id, response.email, '', role ? [role] : [], 'ACTIVE', millId),
      token: response.token,
      millId,
    };
  }
}

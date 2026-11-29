export interface SignInCommand {
  readonly email: string;
  readonly password: string;
  readonly millId?: number;
}

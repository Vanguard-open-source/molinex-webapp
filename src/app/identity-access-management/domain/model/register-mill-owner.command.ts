/** Public onboarding: creates the account, its first mill and the administrator membership. */
export interface RegisterMillOwnerCommand {
  readonly purchaseId: string;
  readonly purchaseToken: string;
  readonly email: string;
  readonly password: string;
  readonly fullName: string;
  readonly millName: string;
  readonly companyName: string;
}

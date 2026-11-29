/** Wire contract published by Spring Boot, independent of frontend role labels. */
export interface SignInResponse {
  readonly id: number;
  readonly email: string;
  readonly role: string | null;
  readonly token: string;
  readonly millId?: number | null;
}

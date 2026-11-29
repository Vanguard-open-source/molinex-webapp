# Release Acceptance Checklist

This checklist records the integrated frontend gates for purchases, roles, and mill-scoped
sessions. Complete it against the target backend environment before creating a release, moving
`develop` into `main`, creating a tag, or deploying the frontend.

## Automated acceptance

Run `npm test -- --watch=false` and confirm the following coverage remains green:

| Area | Acceptance evidence |
| --- | --- |
| Purchase recovery | `plan-purchase.store.spec.ts`, `purchase-reload.spec.ts`, `purchase-invalid-file.spec.ts` |
| Payment lifecycle | `purchase-pending-confirmation.spec.ts`, `purchase-canceled-checkout.spec.ts` |
| Paid registration | `register-mill.spec.ts`, `owner-registration.spec.ts` |
| Role contract and guards | `sign-in-assembler.spec.ts`, `access-policy.spec.ts`, `team-access.spec.ts` |
| Mill-scoped sessions | `team-mills-api.spec.ts`, `team-mills.store.spec.ts`, `membership-refresh.spec.ts` |
| Session isolation | `session-storage.spec.ts`, `session-stale-response.spec.ts`, `session-logout.spec.ts` |
| Release API URL | `environment.spec.ts` |

Then run `npm run build` and confirm the production bundle completes without errors.

## Target-environment acceptance

- [x] The production API URL uses HTTPS and rejects localhost and mock API hosts through an
  automated test.
- [x] The Azure backend public plan catalog responds successfully and allows the frontend origin.
- [ ] Stripe is deliberately enabled in the backend target environment with valid provider secrets.
- [ ] The configured Stripe webhook is reachable and validates its signing secret.
- [ ] Checkout redirects to the provider and a confirmed webhook changes the purchase to `PAID`.
- [ ] A paid purchase can create exactly one initial administrator and mill through registration.
- [ ] Sign-in returns one supported role and a positive `millId` for the selected membership.
- [ ] Administrator, operator, and technician routes allow only their documented capabilities.
- [ ] Switching mills replaces the scoped token and clears data cached for the previous mill.
- [ ] Logout clears the token, role, mill, and authenticated navigation state.

Do not mark the release ready while any target-environment item is unchecked. Never copy the
private `X-Purchase-Token`, JWTs, database credentials, Stripe secrets, or webhook payload secrets
into an issue, document, screenshot, commit, or build log.

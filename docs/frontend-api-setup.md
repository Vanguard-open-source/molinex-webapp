# Frontend API Setup

The web application consumes the Molinex Java REST API. It does not use an embedded JSON server,
ship database data, or maintain a second authentication service.

## Configured endpoints

| Build | Frontend file | API base URL |
| --- | --- | --- |
| Development | `src/environments/environment.development.ts` | `http://localhost:8080/api/v1` |
| Production | `src/environments/environment.ts` | `https://molinex-platform-backend-vanguard.azurewebsites.net/api/v1` |

Angular selects the development file while running `npm start` and the production file while
running `npm run build`.

## Integrated local run

1. Configure and start `molinex-platform-backend` on port `8080` using its documented local profile.
2. Verify that `http://localhost:8080/api/v1/plans` returns the public plan catalog.
3. In this repository, run `npm ci`.
4. Run `npm start` and open `http://localhost:4200`.
5. If browser requests are blocked, configure the backend to allow the exact frontend origin
   `http://localhost:4200` through its CORS setting.

The frontend does not need database, JWT signing, Stripe secret, or webhook variables. Those values
belong to the backend runtime and must remain outside this repository. Do not add real credentials,
tokens, local account data, or generated `.env` files to Git.

## Verification

Before merging a frontend change, run:

```bash
npm ci
npm test -- --watch=false
npm run build
```

The tests validate application behavior without requiring real credentials. The production build
must use the Azure backend URL and must not contain localhost or mock API base URLs.

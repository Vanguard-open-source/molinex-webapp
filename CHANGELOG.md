# Changelog

All notable changes to Molinex are documented in this file.

## [3.0.0] - 2026-11-29

### Added

- Pull-request checks for the complete frontend test suite and production bundle.
- Integrated setup documentation for the local and Azure Java API.

### Changed

- Development builds now consume the local backend on port 8080.
- Production builds now consume the verified Molinex backend in Azure.
- Unauthenticated visits to the application root now begin in the public plan catalog.
- Purchase recovery remains available through a secondary disclosure instead of the primary form.
- Successful sign-in now shows a clear mill-loading transition while protected access is confirmed.

### Removed

- Embedded JSON Server dependency and tracked mock server data.

## [2.0.0] - 2026-11-13

### Added

- Identity and Access Management with sign-in, administrator-only user creation, signal session state, guards and bearer interception.
- Public plan comparison, value proposition and persisted commercial inquiry views in English and Spanish.
- Landing-page terms and privacy footer links.

### Changed

- Numeric waste, machine and maintenance identities and references, server-assigned IDs, and authenticated maintenance principals.
- Role-filtered operational navigation and protected routes; sessionStorage failures do not prevent in-memory sessions.
- Synchronized demo data with the standalone mock API without changing environment base URLs or package versions.

## [0.1.1] - 2026-10-05

### Added

- Azure Static Web Apps navigation fallback for Angular client-side routes.

### Changed

- Production environment now consumes the deployed Molinex mock API.
- Production bundle validated locally against the live Azure API.

## [0.1.0] - 2026-10-04

### Added

- Responsive application shell and bounded-context navigation.
- English and Spanish internationalization support.
- Operational overview for production activities.
- Raw material reception and lot management.
- Production batch and production record management.
- Quality result and production waste registration.
- Machinery inventory management.
- Preventive and corrective maintenance workflows.
- JSON Server mock API with integrated Sprint 2 data.

### Changed

- Aligned the frontend structure with Domain-Driven Design and Clean Architecture.
- Improved production, quality, waste, machinery, and maintenance views.

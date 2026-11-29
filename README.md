# Molinex Web Application

Molinex is a web application for managing and monitoring rice mill operations. It centralizes production, quality control, machinery maintenance, operational alerts, reporting, and access management.

This repository contains the Single-Page Application (SPA) developed by the Vanguard Open Source team.

## Technology Stack

- Angular 22
- TypeScript
- Angular Material
- ngx-translate
- Molinex REST API
- Vitest
- npm

## Prerequisites

- Node.js 24 or later
- npm 11 or later
- Angular CLI 22

## Getting Started

Clone the repository and install the dependencies:

```bash
git clone https://github.com/Vanguard-open-source/molinex-webapp.git
cd molinex-webapp
npm ci
```

Start the Molinex backend on port `8080`, then start the Angular application:

```bash
npm start
```

The application will be available at:

```text
http://localhost:4200
```

## Backend API

The development environment connects to the Java backend at:

```text
http://localhost:8080/api/v1
```

Configure the backend database, JWT secret, optional Stripe integration, and CORS through the
backend project's local environment. Do not store credentials in this repository. The production
build connects to the verified backend at
`https://molinex-platform-backend-vanguard.azurewebsites.net/api/v1`.

## Architecture

The frontend follows Domain-Driven Design principles and organizes the application around the following bounded contexts:

- Commercial Engagement
- Identity and Access Management
- Production Management
- Quality and Yield Control
- Asset and Maintenance Management
- Operational Intelligence
- Reporting and Analytics

Production Management and Quality and Yield Control share common domain concepts through a Shared Kernel.

Each bounded context is organized using the following layers:

- Domain
- Application
- Infrastructure
- Presentation

## Documentation

The product documentation, user stories, wireflows, mockups, C4 diagrams, and Domain-Driven Design artifacts are maintained in the following repository:

[Molinex Project Report](https://github.com/Vanguard-open-source/molinex-report)

For the integrated local and production API configuration, see
[Frontend API Setup](docs/frontend-api-setup.md). Before preparing a release, complete the
[Release Acceptance Checklist](docs/release-acceptance.md).

## Development Workflow

The project uses Git Flow:

- `main`: stable production-ready code.
- `develop`: integration branch.
- `feature/*`: feature development branches.

Commit messages follow the Conventional Commits specification.

## Team

Vanguard Open Source Development Team

## License

This project is licensed under the MIT License.


## Local integrated run

Use Node.js 24 or later. Start the backend locally on port `8080`, run `npm ci`, and then run
`npm start` in this project. The frontend is served on `http://localhost:4200` and uses the local
backend at `http://localhost:8080/api/v1`. The backend must allow that frontend origin through its
CORS configuration. Use only local test accounts and database data; no credentials or seed data are
included in this repository.

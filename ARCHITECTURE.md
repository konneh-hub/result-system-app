# SLUGHUB Architecture

## Overview

SLUGHUB is organized as an enterprise-grade clean architecture application. The structure separates concerns into user interface, application services, domain logic, infrastructure adapters, and shared utilities.

## Layered Architecture

- `app/`: Next.js App Router routes, layouts, and page-level composition.
- `components/`: Reusable UI primitives and domain-specific component groupings.
- `lib/`: Infrastructure adapters, shared helpers, persistence wrappers, and low-level integrations.
- `services/`: Application services and use case orchestration.
- `repositories/`: Persistence contract definitions and repository adapters.
- `hooks/`: Encapsulated React behavior for auth, data fetching, and UI state.
- `types/`: Shared TypeScript interfaces, domain models, and contract definitions.
- `validation/`: Zod schemas and request validation composition.
- `prisma/`: Prisma schema and database configuration.
- `middleware.ts`: Global request handling, auth gating, and routing guards.

## Folder Responsibilities

### `app/`
- Routes are organized by domain feature.
- The single dashboard entry point is rendered here and access control is evaluated by role.
- API routes expose the backend contract for each domain.

### `components/`
- `ui/`: Atomic UI primitives and design system building blocks.
- `forms/`: Form fields, validation wrappers, and shared form layouts.
- `tables/`: Data table layouts, row renderers, and table utilities.
- `charts/`: Analytics and reporting visual components.
- `modals/`: Global modal components for confirmation, alerts, and workflows.
- `layouts/`: Page-level layout wrappers and section scaffolding.

### `lib/`
- Infrastructure adapters such as `prisma/`, `redis/`, and `auth/`.
- Shared helper utilities, audit logging, notifications, and permissions utilities.
- This layer contains integration code without business rules.

### `services/`
- Contains application service classes or modules that orchestrate business use cases.
- Services depend on repository contracts and shared utilities.
- Examples include authentication, academic lifecycle orchestration, result workflow, notifications, and reporting.

### `repositories/`
- Defines persistence interfaces and adapter contracts.
- The application layer depends on these abstractions.
- Repository implementations map to Prisma or other storage adapters.

### `hooks/`
- Client-side composable behaviors for auth state, permission checks, data fetching, and notifications.
- Encapsulates React Query integration and UI event handling.

### `types/`
- Domain models, UI contract definitions, API payload types, and shared enum types.
- Keeps application contracts consistent across layers.

### `validation/`
- Zod schema definitions grouped by domain area.
- Used by `app/api` routes and service boundaries to validate incoming requests.

## Naming Conventions

- Use `PascalCase` for components and class-like services.
- Use `camelCase` for functions, hooks, and utility exports.
- Prefix React hooks with `use`.
- Prefix repository interfaces with the domain entity, e.g. `UserRepository`.
- Keep file names aligned with exported symbols, e.g. `auth-service.ts` exports `AuthService`.

## API Structure

- `app/api/auth/`: Auth routes and session handshake.
- `app/api/administration/`: Administrative endpoints for users, faculties, programmes, and permissions.
- `app/api/academics/`: Academic operations such as courses, allocations, and registrations.
- `app/api/results/`: Result entry, review, approval, publication, and transcript generation.
- `app/api/reports/`: Reporting and analytics endpoints.
- `app/api/notifications/`: Real-time notifications and alerts.

## Development Guidelines

- Keep `services/` free of HTTP concerns; services should operate on typed DTOs.
- Keep `app/api/` routes thin and delegate validation and orchestration to service modules.
- Keep domain types in `types/` and use them across UI, services, and repositories.
- Use `lib/` for implementation details that may change (Redis, Prisma, Auth adapters).

## Future Extensions

This architecture is designed to support:
- multi-tenant university deployments
- audit log analysis
- scheduled background processing
- advanced reporting dashboards
- pluggable role/permission engines

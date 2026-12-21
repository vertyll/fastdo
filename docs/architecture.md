# Architecture

## One address

The front end talks to exactly one host: the VEDS **api-gateway**. Services are never called directly, so the browser
needs no knowledge of how the back end is split up, and the gateway stays the only place where authorization, CORS and
session handling live.

| Concern             | Served from                                                                                                                  |
|---------------------|------------------------------------------------------------------------------------------------------------------------------|
| Sign-in and session | api-gateway (`/auth/authorize`, `/auth/callback`, `/auth/session`)                                                           |
| Accounts and roles  | iam-service (`/auth/**`, `/users/**`, `/roles/**`)                                                                           |
| Projects and tasks  | project-management-service (`/projects/**`, `/project-types/**`, `/project-roles/**`, `/project-user-roles/**`, `/tasks/**`) |
| Notifications       | notification-service (`/notifications/**`, `/ws/notifications`)                                                              |
| Files               | file-service (`/files/**`)                                                                                                   |
| Translation catalog | translation-service (`/translations/**`)                                                                                     |

A component that reaches a service port directly works locally and breaks in the cluster, where only the gateway is
exposed. `environment.apiUrl` is the single place that address appears.

## How the application is laid out

| Layer                                | Holds                                                                                 |
|--------------------------------------|---------------------------------------------------------------------------------------|
| `<feature>/<feature>.page.component` | A routed screen. Owns its filters and table configuration.                            |
| `<feature>/data-access`              | `*.api.service` (HTTP only), `*.service` (orchestration), `*.state.service` (signals) |
| `<feature>/defs`                     | The types that feature exchanges with the back end                                    |
| `shared/components`                  | Atoms, molecules and organisms, consumed by every feature                             |
| `core`                               | The session (`core/auth`), guards, interceptors, i18n and Keycloak's pages            |

State is held in signals on the feature's state service; NGXS carries the cross-cutting slices that outlive a screen.

Dependencies run one way: a feature depends on `core` and `shared`, `core` on `shared`, and `shared` on neither. Where
shared code needs something a feature knows, such as the address of a stored image, it declares an abstract class
(`ImageSource`) and the feature provides it in `app.config.ts`. ESLint's `no-restricted-imports` holds these lines on
every lint.

## Permissions decide what renders

Every row carries the caller's effective permissions, and they decide which actions render: [Permission
gating](mechanisms/permission-gating.md).

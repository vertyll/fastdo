# Architecture

## One address

The front end talks to exactly one host: the VEDS **api-gateway**. Services are never called directly, so the browser
needs no knowledge of how the back end is split up, and the gateway stays the only place where authorization, CORS and
session handling live.

| Concern             | Served from                                                                                        |
|---------------------|----------------------------------------------------------------------------------------------------|
| Sign-in and session | api-gateway (`/auth/authorize`, `/auth/callback`, `/auth/session`)                                 |
| Accounts and roles  | iam-service (`/auth/**`, `/users/**`, `/roles/**`)                                                 |
| Projects and tasks  | project-management-service (`/projects/**`, `/project-types/**`, `/project-roles/**`, `/tasks/**`) |
| Notifications       | notification-service (`/notifications/**`, `/ws/notifications`)                                    |
| Files               | file-service (`/files/**`)                                                                         |
| Translation catalog | translation-service (`/translations/**`)                                                           |

A component that reaches a service port directly works locally and breaks in the cluster, where only the gateway is
exposed. `environment.apiUrl` is the single place that address appears.

## How the application is laid out

| Layer                   | Holds                                                                      |
|-------------------------|----------------------------------------------------------------------------|
| `<feature>/*-page`      | A routed page. Owns its filters and what it loads.                         |
| `<feature>/components`  | The parts its pages are made of                                            |
| `<feature>/data-access` | `*-api` (HTTP only) and what takes more than one call                      |
| `<feature>/<concept>`   | The types of one concept of the API, such as `task/task-link.ts`           |
| `layout`                | The frame around every page: navigation, account, preferences, refreshing  |
| `shared`                | What more than one feature uses and the library does not have              |
| `core`                  | The session (`core/auth`), guards, interceptors, i18n and Keycloak's pages |

A page loads what it shows with `rxResource` and holds the rest in signals; how a list is filtered, sorted and paged is
kept in the address. A page that calls `refreshable` with that resource can be loaded anew, by the button in the top bar
or by pulling it down from its top. What outlives a page is a service: the session in `core/auth`, the unread
notifications in `notification`.

## The navigation

`layout/navigation.ts` holds the whole navigation as data: the modules, the places in each, what can be begun there, and
the roles each is for. The layout draws the library's parts from it, so a new place is one more entry there. The modules
stand in the top bar and the open module's places in the side bar; on a phone both stand at the bottom, one over the
other.

## A project is a space

`/projects/:projectId` opens `ProjectSpacePage`, which loads the project once, with its members, statuses,
categories and the caller's permissions, and provides it as `ProjectSpace` to every page under it: the board, the
backlog, the tasks, the reports, the time and the settings. What a sprint, a stage or story points mean is decided by
VEDS, in its [project planning](https://github.com/vertyll/veds/blob/main/project-management-service/docs/mechanisms/project-planning.md).

## The interface

Components, colors and spacing come from `@vertyll/ui`: [The interface](mechanisms/interface.md).

Dependencies run one way: a feature depends on `core` and `shared`, `core` on `shared`, and `shared` on neither. Where
shared code needs something a feature knows, such as the address of a stored image, it declares an abstract class
(`ImageSource`) and the feature provides it in `app.config.ts`. ESLint's `no-restricted-imports` holds these lines on
every lint.

## Permissions decide what renders

Every row carries the caller's effective permissions, and they decide which actions render: [Permission
gating](mechanisms/permission-gating.md).

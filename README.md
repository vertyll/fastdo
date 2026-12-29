<p align="center">
    <img alt="" src="https://img.shields.io/badge/Angular-DD0031?style=for-the-badge&logo=angular&logoColor=white">
    <img alt="" src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white">
    <img alt="" src="https://img.shields.io/badge/RxJS-B7178C?style=for-the-badge&logo=reactivex&logoColor=white">
    <img alt="" src="https://img.shields.io/badge/Turborepo-EF4444?style=for-the-badge&logo=turborepo&logoColor=white">
</p>

# FastDo

## Project Assumptions

Web application for managing projects and their tasks. The repository holds the front-end only; the back-end is
[VEDS](https://github.com/vertyll/veds), reached through its API gateway.

## Link: <https://fastdo.vertyll.dev>

## Technology Stack

### Front-end

- Angular (standalone components and signals).
- TypeScript.
- RxJS.
- Vertyll UI.
- Plain CSS.
- ngx-translate with ICU MessageFormat, interpreted by FormatJS `intl-messageformat`.
- STOMP over WebSocket for notifications.
- Vitest.
- Turborepo.

### Authentication

- **Identity provider**: Keycloak (realm `veds`); the application has no login form.
- **Pattern**: BFF; the VEDS API gateway keeps the tokens, the browser holds only a session cookie.
- **State**: no token or session in the front-end; the session lives in the gateway, in Redis.
- **Details**: [Authentication](docs/authentication.md).

### Core front-end

- Projects with a board, a backlog with sprints, a task list, reports, time and settings.
- Epics, stories, bugs and tasks, linked to each other, with story points, estimates and logged time.
- Light and dark theme.
- Polish and English; reference data arrives already translated from the back-end.
- Permissions decide what renders.
- Optimistic concurrency and RFC 9457 errors from the back-end are handled in one place.
- And many other features that can be found in the application code.

### Other

- ESLint for static code analysis.
- Prettier for code formatting.

## Documentation

- [Contents](CONTENTS.md) – every document in the repository, the module it belongs to, and what it covers.
- [Glossary](GLOSSARY.md) – every term the docs use, and where it is explained.
- [Standards](STANDARDS.md) – the RFCs and specifications the code implements or depends on.

## Preview Screenshots

### Web view

<img src="screenshots/web/dashboard.png" alt="The dashboard, with the tasks and the recent projects" width="800">

<img src="screenshots/web/board.png" alt="The board of a sprint" width="800">

<img src="screenshots/web/backlog.png" alt="The backlog, with the sprints and their tasks" width="800">

<img src="screenshots/web/tasks.png" alt="The list of tasks" width="800">

<img src="screenshots/web/task.png" alt="A task, with its comments" width="800">

<img src="screenshots/web/reports.png" alt="The reports of a project" width="800">

### Mobile view

| Dashboard                                                                           | Board                                                                       | Task                                                                      | Reports                                                                         |
|-------------------------------------------------------------------------------------|-----------------------------------------------------------------------------|---------------------------------------------------------------------------|---------------------------------------------------------------------------------|
| <img src="screenshots/mobile/dashboard.png" alt="Dashboard on a phone" width="170"> | <img src="screenshots/mobile/board.png" alt="Board on a phone" width="170"> | <img src="screenshots/mobile/task.png" alt="Task on a phone" width="170"> | <img src="screenshots/mobile/reports.png" alt="Reports on a phone" width="170"> |

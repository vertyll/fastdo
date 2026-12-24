# Permission gating

How the front-end decides which actions to offer without knowing what a role means.

Every list row and detail payload carries the caller's effective permissions, resolved by the owning service. The
front end never derives them from a role name.

```typescript
space.can(ProjectRolePermissionEnum.EDIT_PROJECT)
```

> [!WARNING]
>
> An action shown without asking is offered to everybody, and VEDS answers it with 403. A page of its own, such as the
> settings, is gated on its route as well, by `projectPermissionGuard`.

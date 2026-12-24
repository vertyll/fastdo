import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { ProjectRolePermissionEnum } from '../../shared/enums/project-role-permission.enum';
import { TaskPermissionEnum } from '../../shared/enums/task-permission.enum';
import { ProjectsApi } from '../data-access/projects-api';

/** Opens a page of a project only to who holds the permission there; others go to the project's first page. */
export function projectPermissionGuard(permission: ProjectRolePermissionEnum | TaskPermissionEnum): CanActivateFn {
  return route => {
    const projectId = route.paramMap.get('projectId') ?? '';
    const elsewhere = inject(Router).createUrlTree(['/projects', projectId]);
    return inject(ProjectsApi)
      .getPermissions(projectId)
      .pipe(
        map(permissions => permissions.includes(permission) || elsewhere),
        catchError(() => of(elsewhere)),
      );
  };
}

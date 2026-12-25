import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, RedirectFunction, Router, Routes } from '@angular/router';
import { ProjectRolePermissionEnum } from '../shared/enums/project-role-permission.enum';
import { TaskPermissionEnum } from '../shared/enums/task-permission.enum';
import { restoreFilters } from '../shared/utils/list-query';
import { projectPermissionGuard } from './guards/project-permission-guard';

/** Sends an address FastDo once had, kept in emails and bookmarks, to where its page is now. */
function movedTo(pathOf: (params: ActivatedRouteSnapshot['params']) => string[]): RedirectFunction {
  return ({ params }) => inject(Router).createUrlTree(['/projects', ...pathOf(params)]);
}

export const projectRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./project-list-page').then(m => m.ProjectListPage),
    canActivate: [restoreFilters('projects')],
  },
  {
    path: 'new',
    loadComponent: () => import('./project-create-page').then(m => m.ProjectCreatePage),
    title: 'interface.pageTitles.newProject',
  },
  { path: 'edit/:projectId', redirectTo: movedTo(({ projectId }) => [projectId, 'settings']) },
  {
    path: ':projectId/tasks/details/:taskId',
    redirectTo: movedTo(({ projectId, taskId }) => [projectId, 'tasks', taskId]),
  },
  {
    path: ':projectId/tasks/edit/:taskId',
    redirectTo: movedTo(({ projectId, taskId }) => [projectId, 'tasks', taskId, 'edit']),
  },
  {
    path: ':projectId',
    loadComponent: () => import('./project-space-page').then(m => m.ProjectSpacePage),
    children: [
      {
        path: 'tasks/new',
        loadComponent: () => import('../task/task-form-page').then(m => m.TaskFormPage),
        title: 'interface.pageTitles.newTask',
        canActivate: [projectPermissionGuard(TaskPermissionEnum.MANAGE_TASKS)],
      },
      {
        path: 'tasks/:taskId',
        loadComponent: () => import('../task/task-details-page').then(m => m.TaskDetailsPage),
        title: 'interface.pageTitles.taskDetails',
      },
      {
        path: 'tasks/:taskId/edit',
        loadComponent: () => import('../task/task-form-page').then(m => m.TaskFormPage),
        title: 'interface.pageTitles.editTask',
        canActivate: [projectPermissionGuard(TaskPermissionEnum.MANAGE_TASKS)],
      },
      {
        path: '',
        loadComponent: () => import('./project-tabs').then(m => m.ProjectTabs),
        children: [
          { path: '', pathMatch: 'full', redirectTo: 'backlog' },
          {
            path: 'board',
            loadComponent: () => import('../task/board-page').then(m => m.BoardPage),
            title: 'interface.pageTitles.board',
            canActivate: [restoreFilters('board')],
          },
          {
            path: 'backlog',
            loadComponent: () => import('../task/backlog-page').then(m => m.BacklogPage),
            title: 'interface.pageTitles.backlog',
            canActivate: [restoreFilters('backlog')],
          },
          {
            path: 'tasks',
            loadComponent: () => import('../task/task-list-page').then(m => m.TaskListPage),
            title: 'interface.pageTitles.projectTasks',
            canActivate: [restoreFilters('tasks')],
          },
          {
            path: 'reports',
            loadComponent: () => import('../task/reports-page').then(m => m.ReportsPage),
            title: 'interface.pageTitles.reports',
          },
          {
            path: 'time',
            loadComponent: () => import('../task/time-page').then(m => m.TimePage),
            title: 'interface.pageTitles.time',
          },
          {
            path: 'settings',
            loadComponent: () => import('./project-settings-page').then(m => m.ProjectSettingsPage),
            title: 'interface.pageTitles.editProject',
            canActivate: [projectPermissionGuard(ProjectRolePermissionEnum.EDIT_PROJECT)],
          },
        ],
      },
    ],
  },
];

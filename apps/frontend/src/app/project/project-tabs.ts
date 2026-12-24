import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroPlus } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiBreadcrumb, UiBreadcrumbItem } from '@vertyll/ui/breadcrumb';
import { UiButton } from '@vertyll/ui/button';
import { UiEmptyState } from '@vertyll/ui/empty-state';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiNavBar, UiNavBarItem } from '@vertyll/ui/nav';
import { Avatar } from '../shared/components/avatar';
import { ProjectRolePermissionEnum } from '../shared/enums/project-role-permission.enum';
import { TaskPermissionEnum } from '../shared/enums/task-permission.enum';
import { ProjectSpace } from './project-space';

const TASK_PAGES = ['backlog', 'board', 'tasks', 'reports', 'time'];

/** The head of a project and the links to its pages. */
@Component({
  selector: 'app-project-tabs',
  imports: [
    Avatar,
    NgIconComponent,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    TranslatePipe,
    UiBreadcrumb,
    UiBreadcrumbItem,
    UiButton,
    UiEmptyState,
    UiNavBar,
    UiNavBarItem,
    UiPageHeader,
  ],
  viewProviders: [provideIcons({ heroPlus })],
  templateUrl: './project-tabs.html',
  styleUrl: './project-tabs.css',
})
export class ProjectTabs {
  protected readonly space = inject(ProjectSpace);

  protected readonly seesTasks = computed(() => this.space.can(TaskPermissionEnum.VIEW_TASKS));
  protected readonly edits = computed(() => this.space.can(ProjectRolePermissionEnum.EDIT_PROJECT));
  protected readonly pages = computed(() => [
    ...(this.seesTasks() ? TASK_PAGES : []),
    ...(this.edits() ? ['settings'] : []),
  ]);
}

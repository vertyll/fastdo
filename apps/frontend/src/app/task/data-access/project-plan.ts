import { inject, Injectable } from '@angular/core';
import { forkJoin, map, Observable } from 'rxjs';
import { TaskTypeEnum } from '../../shared/enums/task-type.enum';
import { Sprint } from '../defs/sprint.defs';
import { TaskListItem, TaskSortFieldEnum } from '../defs/task.defs';
import { SprintApi } from './sprint-api';
import { wholeList } from '../../shared/utils/whole-list';
import { TasksApi } from './tasks-api';

const MOST_EPICS = 200;

/** What the tasks of a project are gathered in. */
export interface ProjectPlan {
  readonly epics: readonly TaskListItem[];
  readonly sprints: readonly Sprint[];
}

@Injectable({ providedIn: 'root' })
export class ProjectPlans {
  private readonly tasks = inject(TasksApi);
  private readonly sprints = inject(SprintApi);

  public get(projectId: string): Observable<ProjectPlan> {
    return forkJoin({
      epics: wholeList(MOST_EPICS, (offset, limit) =>
        this.tasks.getAllByProjectId(projectId, {
          type: TaskTypeEnum.EPIC,
          sort: TaskSortFieldEnum.NAME,
          offset,
          limit,
        }),
      ).pipe(map(({ items }) => items)),
      sprints: this.sprints.getAll(projectId),
    });
  }
}

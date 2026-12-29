import { computed, inject, Injectable, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { UiOption } from '@vertyll/ui/select';
import { ProjectRolePermissionEnum } from '../shared/project-role-permission';
import { TaskPermissionEnum } from '../shared/task-permission';
import { Language } from '../shared/services/language';
import { latest } from '../shared/utils/latest';
import { ProjectsApi } from './data-access/projects-api';
import { EstimationUnitEnum, WorkLogRules } from './project';
import { ProjectCategory } from './project-category';
import { ProjectStatus } from './project-status';

/**
 * The project whose pages are open, with its members, statuses and categories: loaded once by the space around the
 * pages, which provides it, and read by each of them.
 */
@Injectable()
export class ProjectSpace {
  private readonly api = inject(ProjectsApi);
  private readonly language = inject(Language);

  /** Set by the space from the address, before any of its pages is made. */
  public readonly projectId = signal('');

  // The names of statuses and categories come in the language of the request.
  private readonly resource = rxResource({
    params: () => (this.projectId() ? { projectId: this.projectId(), language: this.language.current() } : undefined),
    stream: ({ params }) => this.api.getByIdWithDetails(params.projectId),
  });

  public readonly details = latest(this.resource);
  public readonly failed = computed(() => this.resource.error() !== undefined && this.details() === undefined);

  public readonly project = computed(() => this.details()?.project);
  /** What the tasks are estimated in. */
  public readonly unit = computed(() => this.project()?.estimation_unit ?? EstimationUnitEnum.STORY_POINTS);
  public readonly inPoints = computed(() => this.unit() === EstimationUnitEnum.STORY_POINTS);

  /** What the project says about time written down on its tasks. */
  public readonly workLogRules = computed<WorkLogRules>(() => ({
    hiddenEnabled: this.project()?.hidden_work_log_enabled ?? false,
    descriptionRequired: this.project()?.work_log_description_required ?? false,
  }));

  public readonly members = computed(() => this.details()?.members ?? []);
  /** The members to choose from, by the name they are known by. */
  public readonly people = computed<readonly UiOption[]>(() =>
    this.members().map(({ user }) => ({
      value: user.id,
      label: user.display_name || user.email,
      description: user.email,
    })),
  );
  public readonly statuses = computed<readonly ProjectStatus[]>(() =>
    [...(this.details()?.statuses ?? [])].sort((one, other) => one.position - other.position),
  );
  public readonly categories = computed<readonly ProjectCategory[]>(() => this.details()?.categories ?? []);

  private readonly permissions = computed(() => new Set(this.details()?.permissions));

  public can(permission: ProjectRolePermissionEnum | TaskPermissionEnum): boolean {
    return this.permissions().has(permission);
  }

  /** Whether the signed-in person plans the work: changes tasks, moves them and runs sprints. */
  public readonly plans = computed(() => this.can(TaskPermissionEnum.MANAGE_TASKS));

  public reload(): void {
    this.resource.reload();
  }
}

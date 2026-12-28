import { Component, computed, effect, ElementRef, inject, input, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiBreadcrumb, UiBreadcrumbItem } from '@vertyll/ui/breadcrumb';
import { UiButton } from '@vertyll/ui/button';
import { UiDatePicker } from '@vertyll/ui/date-picker';
import { UiField, UiInput } from '@vertyll/ui/field';
import { UiFormActions, UiFormGrid, UiFormSection, UiFormWide } from '@vertyll/ui/form-layout';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiCombobox, UiOption, UiSelect } from '@vertyll/ui/select';
import { UiLoading } from '@vertyll/ui/loading';
import { finalize, forkJoin, Observable, of } from 'rxjs';
import { AttachmentsField } from '../file/components/attachments-field';
import { ProjectRoleApi } from '../project/data-access/project-role-api';
import { ProjectSpace } from '../project/project-space';
import { LoadFailed } from '../shared/components/load-failed';
import { TaskPriorityEnum } from '../shared/enums/task-priority.enum';
import { TaskTypeEnum } from '../shared/enums/task-type.enum';
import { FieldErrorPipe } from '../shared/pipes/field-error-pipe';
import { Language } from '../shared/services/language';
import { Messages } from '../shared/services/messages';
import { durationValidator, formatDuration, minutesOf, parseDuration, toDuration } from '../shared/utils/duration';
import { showInvalid, showServerErrors } from '../shared/utils/form-errors';
import { latest } from '../shared/utils/latest';
import { ProjectPlans } from './data-access/project-plan';
import { TasksApi } from './data-access/tasks-api';
import { Sprint, SprintStateEnum } from './defs/sprint.defs';
import { Task, TaskDetails, UpdateTaskPayload } from './defs/task.defs';
import { SprintDialogs } from './sprint-dialogs';
import { translatedOptions } from '../shared/utils/translated-options';
import { referencesTo, referenceTo } from '../shared/utils/object-reference';

const MOST_NAME = 255;

/** What the lists that may be left empty say for nothing. */
const NOTHING = '';

/**
 * A new task, or the change of one. The address of a new one may say what it starts with: `?epic=`, `?sprint=` and
 * `?status=`.
 */
@Component({
  selector: 'app-task-form-page',
  imports: [
    AttachmentsField,
    FieldErrorPipe,
    LoadFailed,
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    UiBreadcrumb,
    UiBreadcrumbItem,
    UiButton,
    UiCombobox,
    UiDatePicker,
    UiField,
    UiFormActions,
    UiFormGrid,
    UiFormSection,
    UiFormWide,
    UiInput,
    UiPageHeader,
    UiSelect,
    UiLoading,
  ],
  templateUrl: './task-form-page.html',
  styleUrl: './task-form-page.css',
})
export class TaskFormPage {
  private readonly api = inject(TasksApi);
  private readonly plans = inject(ProjectPlans);
  private readonly roles = inject(ProjectRoleApi);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly language = inject(Language);
  private readonly messages = inject(Messages);
  private readonly sprintDialogs = inject(SprintDialogs);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly space = inject(ProjectSpace);

  public readonly taskId = input<string>();
  public readonly epic = input<string>();
  public readonly sprint = input<string>();
  public readonly status = input<string>();

  protected readonly resource = rxResource({
    params: () => ({ projectId: this.space.projectId(), taskId: this.taskId(), language: this.language.current() }),
    stream: ({ params: { projectId, taskId } }) =>
      forkJoin({
        details: taskId ? this.api.getOne(taskId) : of(null),
        plan: this.plans.get(projectId),
        roles: this.roles.getAll(),
      }),
  });
  protected readonly loaded = latest(this.resource);
  protected readonly saving = signal(false);

  protected readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(MOST_NAME)],
    }),
    description: new FormControl('', { nonNullable: true }),
    type: new FormControl(TaskTypeEnum.TASK, { nonNullable: true }),
    priority: new FormControl(TaskPriorityEnum.MEDIUM, { nonNullable: true }),
    statusId: new FormControl(NOTHING, { nonNullable: true }),
    assigneeIds: new FormControl<readonly string[]>([], { nonNullable: true }),
    categoryIds: new FormControl<readonly string[]>([], { nonNullable: true }),
    epicId: new FormControl(NOTHING, { nonNullable: true }),
    sprintId: new FormControl(NOTHING, { nonNullable: true }),
    story_points: new FormControl<number | null>(null, [Validators.min(0), Validators.max(1000)]),
    estimated_duration: new FormControl('', { nonNullable: true, validators: durationValidator }),
    due_date: new FormControl<string | null>(null),
    accessRoleId: new FormControl(NOTHING, { nonNullable: true }),
    attachmentIds: new FormControl<readonly string[]>([], { nonNullable: true }),
  });

  protected readonly types = computed(() =>
    translatedOptions(this.translate, 'interface.task.types', Object.values(TaskTypeEnum)),
  );
  protected readonly priorities = computed(() =>
    translatedOptions(this.translate, 'interface.task.priorities', Object.values(TaskPriorityEnum)),
  );
  protected readonly statuses = computed(() => this.withNothing('-', this.space.statuses()));
  protected readonly categories = computed(() =>
    this.space.categories().map(({ id, name }) => ({ value: id, label: name })),
  );
  protected readonly epics = computed(() => this.withNothing('-', this.loaded()?.plan.epics ?? []));
  protected readonly accessRoles = computed(() =>
    this.withNothing(this.translate.instant('interface.task.noAccessRole') as string, this.loaded()?.roles ?? []),
  );

  /** Open sprints, and the one the task is in though it has ended. */
  protected readonly sprints = computed(() => {
    const { plan, details } = this.loaded() ?? {};
    return this.withNothing(
      '-',
      (plan?.sprints ?? []).filter(
        ({ id, state }) => state !== SprintStateEnum.COMPLETED || id === details?.task.sprint?.id,
      ),
    );
  });

  /** The members, and those who have the task though they have left. */
  protected readonly people = computed(() => {
    const members = this.space.people();
    const known = new Set(members.map(({ value }) => value));
    const left = (this.loaded()?.details?.assignees ?? [])
      .filter(({ id }) => !known.has(id))
      .map(({ id, display_name }) => ({ value: id, label: display_name }));
    return [...members, ...left];
  });

  private filled = false;

  constructor() {
    // An epic gathers tasks, so it is in no epic or sprint itself.
    this.form.controls.type.valueChanges.pipe(takeUntilDestroyed()).subscribe(type => {
      const { epicId, sprintId } = this.form.controls;
      for (const control of [epicId, sprintId]) {
        if (type === TaskTypeEnum.EPIC) {
          control.reset();
          control.disable();
        } else {
          control.enable();
        }
      }
    });
    // Only once: a change of the language loads the names anew, and must not undo what was typed.
    effect(() => this.fillOnce(this.loaded()));
  }

  protected async save(): Promise<void> {
    if (this.form.invalid) {
      showInvalid(this.form, this.host);
      return;
    }
    const payload = this.payload();
    if (!(await this.agreesToScope(payload))) {
      return;
    }
    this.saving.set(true);
    this.send(payload)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: task => {
          this.messages.success(this.taskId() ? 'interface.task.updated' : 'interface.task.added');
          void this.router.navigate(['/projects', task.project.id, 'tasks', task.id]);
        },
        error: (error: unknown) => showServerErrors(this.form, error),
      });
  }

  /** Asks when the task comes into the sprint that runs, or leaves it. */
  private agreesToScope({ name, sprint, story_points, estimated_duration }: UpdateTaskPayload): Promise<boolean> {
    const { plan, details } = this.loaded() ?? {};
    const sprintOf = (id: string | null | undefined): Sprint | null => plan?.sprints.find(one => one.id === id) ?? null;
    return this.sprintDialogs.confirmScope(
      sprintOf(details?.task.sprint?.id),
      sprintOf(sprint?.id),
      { name, story_points: story_points ?? null, estimated_duration: estimated_duration ?? null },
      this.space.unit(),
    );
  }

  private send(payload: UpdateTaskPayload): Observable<Task> {
    const task = this.loaded()?.details?.task;
    return task ? this.api.update(task.id, payload, task.version) : this.api.add(this.space.projectId(), payload);
  }

  private fillOnce(loaded: ReturnType<typeof this.loaded>): void {
    if (loaded && !this.filled) {
      this.filled = true;
      this.fill(loaded.details);
    }
  }

  private fill(details: TaskDetails | null): void {
    if (details) {
      this.form.patchValue(this.valuesOf(details.task));
      return;
    }
    this.form.patchValue({
      statusId: this.status() ?? this.space.statuses()[0]?.id ?? NOTHING,
      epicId: this.epic() ?? NOTHING,
      sprintId: this.sprint() ?? NOTHING,
    });
  }

  private payload(): UpdateTaskPayload {
    const { statusId, epicId, sprintId, accessRoleId, assigneeIds, categoryIds, attachmentIds, ...value } =
      this.form.getRawValue();
    const estimate = parseDuration(value.estimated_duration);
    return {
      ...value,
      name: value.name.trim(),
      description: value.description.trim() || null,
      status: referenceTo(statusId),
      epic: referenceTo(epicId),
      sprint: referenceTo(sprintId),
      access_role: referenceTo(accessRoleId),
      estimated_duration: estimate === null ? null : toDuration(estimate),
      assignees: referencesTo(assigneeIds),
      categories: referencesTo(categoryIds),
      attachments: referencesTo(attachmentIds),
    };
  }

  private withNothing(label: string, items: readonly { id: string; name: string }[]): UiOption[] {
    return [{ value: NOTHING, label }, ...items.map(({ id, name }) => ({ value: id, label: name }))];
  }

  private valuesOf(task: Task): typeof this.form.value {
    return {
      name: task.name,
      description: task.description ?? '',
      type: task.type,
      priority: task.priority,
      statusId: task.status?.id ?? NOTHING,
      assigneeIds: task.assignees.map(({ id }) => id),
      categoryIds: task.categories.map(({ id }) => id),
      epicId: task.epic?.id ?? NOTHING,
      sprintId: task.sprint?.id ?? NOTHING,
      story_points: task.story_points,
      estimated_duration: task.estimated_duration ? formatDuration(minutesOf(task.estimated_duration)) : '',
      due_date: task.due_date,
      accessRoleId: task.access_role?.id ?? NOTHING,
      attachmentIds: task.attachments.map(({ id }) => id),
    };
  }
}

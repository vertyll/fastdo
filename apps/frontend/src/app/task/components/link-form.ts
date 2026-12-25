import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, computed, ElementRef, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiDialog } from '@vertyll/ui/dialog';
import { UiField } from '@vertyll/ui/field';
import { UiFormGrid } from '@vertyll/ui/form-layout';
import { UiLoadMore } from '@vertyll/ui/load-more';
import { UiCombobox, UiSelect } from '@vertyll/ui/select';
import { debouncedSignal } from '@vertyll/ui/utilities';
import { finalize } from 'rxjs';
import { FieldErrorPipe } from '../../shared/pipes/field-error-pipe';
import { endlessList } from '../../shared/utils/endless-list';
import { showInvalid } from '../../shared/utils/form-errors';
import { TasksApi } from '../data-access/tasks-api';
import { TaskLinkTypeEnum, TaskSortFieldEnum } from '../defs/task.defs';

export interface LinkFormData {
  readonly projectId: string;
  readonly taskId: string;
  /** The tasks it is tied to already. */
  readonly linked: readonly string[];
}

/** How many tasks come at a time. */
const PART = 20;
const REST_MS = 300;

/** A link reads from the task it is added to; one that reads the other way is added from the other task. */
const DIRECTIONS = [
  { value: 'blocks', type: TaskLinkTypeEnum.BLOCKS, outward: true },
  { value: 'blocked', type: TaskLinkTypeEnum.BLOCKS, outward: false },
  { value: 'duplicates', type: TaskLinkTypeEnum.DUPLICATES, outward: true },
  { value: 'duplicated', type: TaskLinkTypeEnum.DUPLICATES, outward: false },
  { value: 'relates', type: TaskLinkTypeEnum.RELATES_TO, outward: true },
] as const;

@Component({
  selector: 'app-link-form',
  imports: [
    FieldErrorPipe,
    ReactiveFormsModule,
    TranslatePipe,
    UiButton,
    UiCombobox,
    UiDialog,
    UiField,
    UiFormGrid,
    UiLoadMore,
    UiSelect,
  ],
  templateUrl: './link-form.html',
})
export class LinkForm {
  private readonly api = inject(TasksApi);
  private readonly translate = inject(TranslateService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly data = inject<LinkFormData>(DIALOG_DATA);

  protected readonly dialog = inject<DialogRef<boolean>>(DialogRef);
  protected readonly saving = signal(false);

  protected readonly form = new FormGroup({
    direction: new FormControl<string>(DIRECTIONS[0].value, { nonNullable: true }),
    taskId: new FormControl<string | null>(null, Validators.required),
  });

  protected readonly directions = DIRECTIONS.map(({ value, type, outward }) => ({
    value,
    label: this.translate.instant(`interface.task.link_types.${type.toLowerCase()}.${outward ? 'outward' : 'inward'}`),
  }));

  protected readonly search = signal('');
  private readonly searched = debouncedSignal(this.search, REST_MS);

  protected readonly tasks = endlessList(
    page =>
      this.api.getAllByProjectId(this.data.projectId, {
        ...(this.searched() && { searchTerm: this.searched() }),
        sortBy: TaskSortFieldEnum.UPDATED_AT,
        sortDescending: true,
        page,
        size: PART,
      }),
    () => this.searched(),
  );
  protected readonly options = computed(() => {
    const taken = new Set([this.data.taskId, ...this.data.linked]);
    return (this.tasks.items() ?? [])
      .filter(({ id }) => !taken.has(id))
      .map(({ id, number, name }) => ({ value: id, label: `#${number} ${name}` }));
  });

  protected save(): void {
    const { direction, taskId } = this.form.getRawValue();
    const chosen = DIRECTIONS.find(({ value }) => value === direction);
    if (!chosen || taskId === null) {
      showInvalid(this.form, this.host);
      return;
    }
    const [from, to] = chosen.outward ? [this.data.taskId, taskId] : [taskId, this.data.taskId];
    this.saving.set(true);
    this.api
      .link(from, to, chosen.type)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({ next: () => this.dialog.close(true), error: () => {} });
  }
}

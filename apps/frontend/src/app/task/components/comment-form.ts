import { Component, computed, ElementRef, inject, input, OnInit, output, signal } from '@angular/core';
import { FormControl, FormGroup, FormGroupDirective, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiField, UiInput } from '@vertyll/ui/field';
import { UiSelect } from '@vertyll/ui/select';
import { finalize } from 'rxjs';
import { AttachmentsField } from '../../file/components/attachments-field';
import { CommentVisibilityEnum } from '../../shared/enums/comment-visibility.enum';
import { FieldErrorPipe } from '../../shared/pipes/field-error-pipe';
import { showInvalid, showServerErrors } from '../../shared/utils/form-errors';
import { TasksApi } from '../data-access/tasks-api';
import { TaskComment } from '../defs/task.defs';
import { translatedOptions } from '../../shared/utils/translated-options';
import { referencesTo } from '../../shared/utils/object-reference';

/** Writes a comment, or changes one. */
@Component({
  selector: 'app-comment-form',
  imports: [AttachmentsField, FieldErrorPipe, ReactiveFormsModule, TranslatePipe, UiButton, UiField, UiInput, UiSelect],
  templateUrl: './comment-form.html',
  styleUrl: './comment-form.css',
})
export class CommentForm implements OnInit {
  private readonly api = inject(TasksApi);
  private readonly translate = inject(TranslateService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  public readonly taskId = input.required<string>();
  /** The comment changed; a new one is written without it. */
  public readonly comment = input<TaskComment>();
  /** Whether the signed-in person may write for the team only. */
  public readonly forTeam = input.required<boolean>();
  public readonly saved = output();
  public readonly cancelled = output();

  protected readonly saving = signal(false);
  protected readonly form = new FormGroup({
    content: new FormControl('', { nonNullable: true, validators: Validators.required }),
    attachmentIds: new FormControl<readonly string[]>([], { nonNullable: true }),
    visibility: new FormControl(CommentVisibilityEnum.PROJECT, { nonNullable: true }),
  });

  protected readonly visibilities = computed(() =>
    translatedOptions(this.translate, 'interface.task.commentVisibilities', Object.values(CommentVisibilityEnum)),
  );

  public ngOnInit(): void {
    const comment = this.comment();
    if (comment) {
      const { content, attachments, visibility } = comment;
      this.form.setValue({ content, attachmentIds: attachments.map(({ id }) => id), visibility });
    }
  }

  protected save(form: FormGroupDirective): void {
    if (this.form.invalid) {
      showInvalid(this.form, this.host);
      return;
    }
    const { content, attachmentIds, visibility } = this.form.getRawValue();
    const payload = { content: content.trim(), attachments: referencesTo(attachmentIds), visibility };
    const comment = this.comment();
    this.saving.set(true);
    (comment
      ? this.api.updateComment(comment.id, payload, comment.version)
      : this.api.createComment(this.taskId(), payload)
    )
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          form.resetForm();
          this.saved.emit();
        },
        error: (error: unknown) => showServerErrors(this.form, error),
      });
  }
}

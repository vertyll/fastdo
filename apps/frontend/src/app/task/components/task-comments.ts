import { Component, inject, input, output, signal } from '@angular/core';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroEllipsisVertical } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiBadge } from '@vertyll/ui/badge';
import { UiButton } from '@vertyll/ui/button';
import { UiMenu, UiMenuItem, UiMenuTrigger } from '@vertyll/ui/menu';
import { noop } from 'rxjs';
import { AuthStore } from '../../core/auth/auth-store';
import { Attachment } from '../../file/components/attachment';
import { LinkedText } from '../../shared/components/linked-text';
import { Avatar } from '../../shared/components/avatar';
import { CommentVisibilityEnum } from '../../shared/comment-visibility';
import { AppDatePipe } from '../../shared/pipes/app-date-pipe';
import { Confirmations } from '../../shared/services/confirmations';
import { TasksApi } from '../data-access/tasks-api';
import { TaskComment } from '../task-comment';
import { CommentForm } from './comment-form';

@Component({
  selector: 'app-task-comments',
  imports: [
    AppDatePipe,
    Attachment,
    Avatar,
    LinkedText,
    CommentForm,
    NgIconComponent,
    TranslatePipe,
    UiBadge,
    UiButton,
    UiMenu,
    UiMenuItem,
    UiMenuTrigger,
  ],
  viewProviders: [provideIcons({ heroEllipsisVertical })],
  templateUrl: './task-comments.html',
  styleUrl: './task-comments.css',
})
export class TaskComments {
  private readonly api = inject(TasksApi);
  private readonly confirmations = inject(Confirmations);

  public readonly taskId = input.required<string>();
  public readonly comments = input.required<readonly TaskComment[]>();
  /** Whether the signed-in person may write comments. */
  public readonly writes = input.required<boolean>();
  /** Whether they may delete those of others. */
  public readonly plans = input.required<boolean>();
  /** Whether they read and write comments for the team only. */
  public readonly forTeam = input.required<boolean>();
  public readonly changed = output();

  protected readonly userId = inject(AuthStore).userId;
  protected readonly team = CommentVisibilityEnum.TEAM;
  protected readonly editing = signal<string | null>(null);

  protected saved(): void {
    this.editing.set(null);
    this.changed.emit();
  }

  protected async delete(comment: TaskComment): Promise<void> {
    if (await this.confirmations.destructive('interface.task.deleteComment', 'interface.task.deleteCommentText')) {
      this.api.deleteComment(comment.id).subscribe({ next: () => this.changed.emit(), error: noop });
    }
  }
}

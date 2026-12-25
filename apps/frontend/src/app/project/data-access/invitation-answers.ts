import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize, Observable, tap } from 'rxjs';
import { Messages } from '../../shared/services/messages';
import { ProjectsApi } from './projects-api';

/** Answers an invitation to a project, wherever it is shown, and opens the project once it is accepted. */
@Injectable({ providedIn: 'root' })
export class InvitationAnswers {
  private readonly api = inject(ProjectsApi);
  private readonly messages = inject(Messages);
  private readonly router = inject(Router);
  private readonly _answering = signal<string | null>(null);
  private readonly _given = signal(0);

  /** The invitation whose answer is on its way. */
  public readonly answering = this._answering.asReadonly();
  /** How many were answered so far, for a list of them to load anew. */
  public readonly given = this._given.asReadonly();

  public answer(invitationId: string, projectId: string | null, accept: boolean): Observable<void> {
    this._answering.set(invitationId);
    const answer$ = accept ? this.api.acceptInvitation({ invitationId }) : this.api.rejectInvitation({ invitationId });
    return answer$.pipe(
      tap(() => {
        this.messages.success(
          accept ? 'interface.project_invitation.accept_success' : 'interface.project_invitation.reject_success',
        );
        this._given.update(given => given + 1);
        if (accept && projectId) {
          void this.router.navigate(['/projects', projectId]);
        }
      }),
      finalize(() => this._answering.set(null)),
    );
  }
}

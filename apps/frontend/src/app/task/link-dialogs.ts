import { inject, Injectable } from '@angular/core';
import { UiDialogs } from '@vertyll/ui/dialog';
import { firstValueFrom } from 'rxjs';
import { LinkForm, LinkFormData } from './components/link-form';
import { TaskLink } from './defs/task.defs';

/** The dialog that ties a task to another; it answers whether that was done. */
@Injectable({ providedIn: 'root' })
export class LinkDialogs {
  private readonly dialogs = inject(UiDialogs);

  public async add(projectId: string, taskId: string, links: readonly TaskLink[]): Promise<boolean> {
    const data: LinkFormData = { projectId, taskId, linked: links.map(({ task }) => task.id) };
    return (await firstValueFrom(this.dialogs.open<boolean>(LinkForm, { data }).closed)) === true;
  }
}

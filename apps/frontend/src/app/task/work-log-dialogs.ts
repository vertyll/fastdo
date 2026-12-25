import { inject, Injectable } from '@angular/core';
import { UiDialogs } from '@vertyll/ui/dialog';
import { firstValueFrom } from 'rxjs';
import { WorkLogRules } from '../project/defs/project.defs';
import { WorkLogForm, WorkLogFormData } from './components/work-log-form';
import { WorkLogEntry } from './defs/task.defs';

/** The dialogs that write down time spent; each answers whether something was saved. */
@Injectable({ providedIn: 'root' })
export class WorkLogDialogs {
  private readonly dialogs = inject(UiDialogs);

  public log(taskId: string, rules: WorkLogRules): Promise<boolean> {
    return this.open({ taskId, entry: null, rules });
  }

  public edit(entry: WorkLogEntry, rules: WorkLogRules): Promise<boolean> {
    return this.open({ taskId: entry.task.id, entry, rules });
  }

  private async open(data: WorkLogFormData): Promise<boolean> {
    return (await firstValueFrom(this.dialogs.open<boolean>(WorkLogForm, { data }).closed)) === true;
  }
}

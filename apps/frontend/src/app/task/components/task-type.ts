import { booleanAttribute, Component, computed, input } from '@angular/core';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroBolt, heroBookmark, heroBugAnt, heroCheckCircle } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { TaskTypeEnum } from '../../shared/enums/task-type.enum';
import { TYPE_ICONS } from '../utils/task-looks';

/** The kind of a task as an icon, with its name for whoever does not see it, or beside it with `named`. */
@Component({
  selector: 'app-task-type',
  imports: [NgIconComponent, TranslatePipe],
  viewProviders: [provideIcons({ heroBolt, heroBookmark, heroBugAnt, heroCheckCircle })],
  templateUrl: './task-type.html',
  styleUrl: './task-type.css',
  host: { '[attr.data-type]': 'type()' },
})
export class TaskType {
  public readonly type = input.required<TaskTypeEnum>();
  public readonly named = input(false, { transform: booleanAttribute });

  protected readonly icon = computed(() => TYPE_ICONS[this.type()]);
}

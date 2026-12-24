import { booleanAttribute, Component, input, output } from '@angular/core';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroCheck, heroXMark } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiTooltip } from '@vertyll/ui/tooltip';

/** Accepts or rejects what a person was invited to, as two icons at the end of its row. */
@Component({
  selector: 'app-answer',
  imports: [NgIconComponent, TranslatePipe, UiButton, UiTooltip],
  viewProviders: [provideIcons({ heroCheck, heroXMark })],
  templateUrl: './answer.html',
  styleUrl: './answer.css',
})
export class Answer {
  /** Whether an answer is on its way. */
  public readonly busy = input(false, { transform: booleanAttribute });

  /** `true` for yes. */
  public readonly answered = output<boolean>();
}

import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { UiSkeleton } from '@vertyll/ui/skeleton';

/** Stands where the board will be, the first time it loads. */
@Component({
  selector: 'app-board-skeleton',
  imports: [TranslatePipe, UiSkeleton],
  templateUrl: './board-skeleton.html',
  styleUrl: './board-skeleton.css',
})
export class BoardSkeleton {
  /** How many cards stand in each column. */
  protected readonly columns = [[1, 2, 3], [1, 2], [1], [1, 2]];
}

import { booleanAttribute, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { UiSkeleton } from '@vertyll/ui/skeleton';

/**
 * Stands where a table or a list will be, the first time it loads; later the rows shown stay until the new ones come.
 * `--picture-size` is the size of the picture that begins a row of a list.
 */
@Component({
  selector: 'app-rows-skeleton',
  imports: [TranslatePipe, UiSkeleton],
  templateUrl: './rows-skeleton.html',
  styleUrl: './rows-skeleton.css',
})
export class RowsSkeleton {
  /** Whether it is a list, with a picture and two lines in a row, rather than a table with its count above. */
  public readonly list = input(false, { transform: booleanAttribute });

  protected readonly rows = [1, 2, 3, 4, 5, 6, 7];
}

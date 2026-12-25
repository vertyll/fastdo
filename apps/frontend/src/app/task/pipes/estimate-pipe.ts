import { inject, Injectable, Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { EstimationUnitEnum } from '../../project/defs/project.defs';
import { formatDuration } from '../../shared/utils/duration';

/** An estimate with its unit, such as `5 SP` or `1h 30m`. */
@Injectable({ providedIn: 'root' })
@Pipe({ name: 'estimate' })
export class EstimatePipe implements PipeTransform {
  private readonly translate = inject(TranslateService);

  public transform(amount: number, unit: EstimationUnitEnum): string {
    return unit === EstimationUnitEnum.TIME
      ? formatDuration(amount)
      : this.translate.instant('interface.task.points_short', { points: amount });
  }
}

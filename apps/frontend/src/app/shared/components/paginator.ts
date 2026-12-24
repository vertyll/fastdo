import { Component, inject, input } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiPaginator } from '@vertyll/ui/pagination';
import { PAGE_SIZES, PageQuery } from '../utils/list-query';

/** The library's paginator in FastDo's words. */
@Component({
  selector: 'app-paginator',
  imports: [TranslatePipe, UiPaginator],
  templateUrl: './paginator.html',
})
export class Paginator {
  private readonly translate = inject(TranslateService);

  public readonly paging = input.required<PageQuery>();
  public readonly total = input.required<number>();

  protected readonly sizes = PAGE_SIZES;
  protected readonly pageText = (page: number, amountPages: number): string =>
    this.translate.instant('Paginator.pageXOfY', { page, amountPages });
  protected readonly totalText = (total: number): string => this.translate.instant('Paginator.total', { total });
}

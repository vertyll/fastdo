import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { UiBadge } from '@vertyll/ui/badge';
import { UiCard } from '@vertyll/ui/card';
import { UiChart } from '@vertyll/ui/chart';
import { UiDatePicker, UiDateRange } from '@vertyll/ui/date-picker';
import { UiEmptyState } from '@vertyll/ui/empty-state';
import { UiFilter, UiFilterBar } from '@vertyll/ui/filter';
import { UiLoading } from '@vertyll/ui/loading';
import { querySignal } from '@vertyll/ui/router';
import { UiScrollArea } from '@vertyll/ui/scroll-area';
import { UiTable, UiTableBar, UiTableCell } from '@vertyll/ui/table';
import { addDays, today } from '@vertyll/ui/utilities';
import { ProjectSpace } from '../project/project-space';
import { LoadFailed } from '../shared/components/load-failed';
import { Paginator } from '../shared/components/paginator';
import { AppDatePipe, formatDate } from '../shared/pipes/app-date-pipe';
import { DurationPipe } from '../shared/pipes/duration-pipe';
import { Language } from '../shared/services/language';
import { controlOf } from '../shared/utils/control-of';
import { formatDuration } from '../shared/utils/duration';
import { refreshable } from '../shared/services/page-refresh';
import { latest } from '../shared/utils/latest';
import { pageQuery } from '../shared/utils/list-query';
import { ReportApi } from './data-access/report-api';
import { minutesByDay, minutesByPerson } from './utils/time-report';

const DAYS_SHOWN = 14;
const MINUTES_PER_HOUR = 60;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** The time spent on a project: by day, by person, and entry by entry. */
@Component({
  selector: 'app-time-page',
  imports: [
    AppDatePipe,
    DurationPipe,
    LoadFailed,
    Paginator,
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    UiBadge,
    UiCard,
    UiChart,
    UiDatePicker,
    UiEmptyState,
    UiFilter,
    UiFilterBar,
    UiLoading,
    UiScrollArea,
    UiTable,
    UiTableBar,
    UiTableCell,
  ],
  templateUrl: './time-page.html',
  styleUrl: './time-page.css',
})
export class TimePage {
  private readonly api = inject(ReportApi);
  private readonly language = inject(Language);

  protected readonly space = inject(ProjectSpace);

  private readonly from = querySignal('from', { isValid: value => DAY.test(value) });
  private readonly to = querySignal('to', { isValid: value => DAY.test(value) });
  protected readonly author = querySignal('person');
  protected readonly paging = pageQuery();
  protected readonly today = today();

  /** The last two weeks, unless other days were chosen. */
  protected readonly range = computed<UiDateRange>(() => ({
    start: this.from() || addDays(this.today, 1 - DAYS_SHOWN),
    end: this.to() || this.today,
  }));
  protected readonly days = controlOf<UiDateRange | null>(this.range, range => this.chooseRange(range));

  protected readonly resource = rxResource({
    params: () => ({
      projectId: this.space.projectId(),
      search: {
        from: this.range().start,
        to: this.range().end,
        ...(this.author() && { author_id: this.author() }),
        offset: this.paging.offset(),
        limit: this.paging.size(),
      },
    }),
    stream: ({ params }) => this.api.getWorkLog(params.projectId, params.search),
  });
  protected readonly loaded = latest(this.resource);

  protected readonly byDay = computed(() => {
    const { start, end } = this.range();
    const days = minutesByDay(this.loaded()?.days ?? [], start, end);
    return {
      names: days.map(({ day }) => formatDate(day, 'shortDay', this.language.locale())),
      series: [
        { name: this.space.project()?.name ?? '', values: days.map(({ minutes }) => minutes / MINUTES_PER_HOUR) },
      ],
    };
  });
  protected readonly byPerson = computed(() => minutesByPerson(this.loaded()?.days ?? []));
  protected readonly hours = (hours: number): string => formatDuration(Math.round(hours * MINUTES_PER_HOUR));

  constructor() {
    refreshable(this.resource);
  }

  protected chooseAuthor(author: string): void {
    this.author.set(author);
    this.paging.set(1);
  }

  private chooseRange(range: UiDateRange | null): void {
    if (range) {
      this.from.set(range.start);
      this.to.set(range.end);
      this.paging.set(1);
    }
  }
}

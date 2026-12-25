import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroArrowDownTray, heroArrowUpTray, heroEllipsisVertical, heroLockClosed } from '@ng-icons/heroicons/outline';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiBadge } from '@vertyll/ui/badge';
import { UiButton } from '@vertyll/ui/button';
import { UiCheckbox } from '@vertyll/ui/choice';
import { UiDialogs } from '@vertyll/ui/dialog';
import { UiEmptyState } from '@vertyll/ui/empty-state';
import { UiFilter, UiFilterBar } from '@vertyll/ui/filter';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiLoading } from '@vertyll/ui/loading';
import { UiMenu, UiMenuItem, UiMenuTrigger } from '@vertyll/ui/menu';
import { querySignal } from '@vertyll/ui/router';
import { UiScrollArea } from '@vertyll/ui/scroll-area';
import {
  rowSelection,
  UiTable,
  UiTableActions,
  UiTableBar,
  UiTableCell,
  UiTableRow,
  UiTableSticky,
} from '@vertyll/ui/table';
import { UiTooltip } from '@vertyll/ui/tooltip';
import { download } from '@vertyll/ui/utilities';
import { finalize } from 'rxjs';
import { RowsSkeleton } from '../shared/components/rows-skeleton';
import { LoadFailed } from '../shared/components/load-failed';
import { Paginator } from '../shared/components/paginator';
import { SearchField } from '../shared/components/search-field';
import { AppDatePipe } from '../shared/pipes/app-date-pipe';
import { Language } from '../shared/services/language';
import { Messages } from '../shared/services/messages';
import { refreshable } from '../shared/services/page-refresh';
import { latest } from '../shared/utils/latest';
import { pageQuery } from '../shared/utils/list-query';
import { EditTarget, TranslationForm } from './components/translation-form';
import { RejectedImport } from './components/rejected-import';
import { TranslationAdminApi } from './data-access/translation-admin-api';
import { TranslationKeyDetails, TranslationValue } from './defs/translation.defs';
import { rejectionsOf } from './utils/rejections-of';

const MISSING = 'missing';

/** Every text FastDo shows, which an administrator may word differently unless it is locked. */
@Component({
  selector: 'app-translations-page',
  imports: [
    RowsSkeleton,
    AppDatePipe,
    LoadFailed,
    NgIconComponent,
    Paginator,
    SearchField,
    TranslatePipe,
    UiBadge,
    UiButton,
    UiCheckbox,
    UiEmptyState,
    UiFilter,
    UiFilterBar,
    UiLoading,
    UiPageHeader,
    UiScrollArea,
    UiMenu,
    UiMenuItem,
    UiMenuTrigger,
    UiTable,
    UiTableActions,
    UiTableBar,
    UiTableCell,
    UiTableRow,
    UiTableSticky,
    UiTooltip,
  ],
  viewProviders: [provideIcons({ heroArrowDownTray, heroArrowUpTray, heroEllipsisVertical, heroLockClosed })],
  templateUrl: './translations-page.html',
  styleUrl: './admin-page.css',
})
export class TranslationsPage {
  private readonly api = inject(TranslationAdminApi);
  private readonly dialogs = inject(UiDialogs);
  private readonly messages = inject(Messages);
  private readonly translate = inject(TranslateService);

  protected readonly language = inject(Language);
  protected readonly find = querySignal('find', { replaceUrl: true });
  protected readonly service = querySignal('service', { replaceUrl: true });
  protected readonly show = querySignal('show', { isValid: value => value === MISSING });
  protected readonly narrowed = computed(() => [this.find(), this.service(), this.show()].some(Boolean));
  protected readonly paging = pageQuery();
  protected readonly showOptions = computed(() => [
    { value: MISSING, label: this.translate.instant('interface.admin.only_missing') },
  ]);

  protected readonly resource = rxResource({
    params: () => ({
      searchTerm: this.find().trim() || undefined,
      sourceService: this.service().trim() || undefined,
      onlyMissing: this.show() === MISSING,
      page: this.paging.page() - 1,
      size: this.paging.size(),
    }),
    stream: ({ params }) => this.api.searchKeys(params),
  });
  protected readonly page = latest(this.resource);
  private readonly keys = computed(() => this.page()?.items ?? []);

  /** The languages of the texts, a column for each. */
  protected readonly languages = computed(() => [...new Set(this.keys().flatMap(languagesOf))]);

  protected readonly selection = rowSelection(
    computed(() =>
      this.keys()
        .filter(({ locked }) => !locked)
        .map(({ key }) => key),
    ),
  );

  protected readonly importing = signal(false);
  protected readonly exporting = signal(false);

  constructor() {
    refreshable(this.resource);
  }

  protected valueIn(entry: TranslationKeyDetails, language: string): TranslationValue | undefined {
    return entry.values.find(value => value.language === language);
  }

  protected choose(filter: { set(value: string): void }, value: string): void {
    filter.set(value);
    this.paging.set(1);
  }

  protected clear(): void {
    [this.find, this.service, this.show].forEach(filter => filter.set(''));
    this.paging.set(1);
  }

  protected editOne(entry: TranslationKeyDetails): void {
    this.edit(targetsOf(entry));
  }

  protected editSelected(): void {
    this.edit(
      this.keys()
        .filter(({ key }) => this.selection.ids().has(key))
        .flatMap(targetsOf),
    );
  }

  protected restoreDefault(key: string, language: string): void {
    this.api.clearOverride(key, language).subscribe({ next: () => this.showChanged(), error: () => {} });
  }

  protected exportSpreadsheet(): void {
    this.exporting.set(true);
    this.api
      .exportSpreadsheet()
      .pipe(finalize(() => this.exporting.set(false)))
      .subscribe({ next: file => download(file, 'translations.xlsx'), error: () => {} });
  }

  protected importSpreadsheet(event: Event): void {
    const field = event.target as HTMLInputElement;
    const file = field.files?.[0];
    // Emptied, so the same file can be chosen again.
    field.value = '';
    if (!file) {
      return;
    }
    this.importing.set(true);
    this.api
      .importSpreadsheet(file)
      .pipe(finalize(() => this.importing.set(false)))
      .subscribe({
        next: ({ updated, unchanged }) => {
          this.messages.success('interface.admin.import_done', { updated, unchanged });
          this.showChanged();
        },
        error: (error: unknown) => {
          const rejections = rejectionsOf(error);
          if (rejections.length > 0) {
            this.dialogs.open(RejectedImport, { data: rejections, width: '64rem' });
          }
        },
      });
  }

  /** The list, and FastDo itself, with the texts just changed. */
  private showChanged(): void {
    this.resource.reload();
    this.language.reload();
  }

  private edit(targets: readonly EditTarget[]): void {
    this.dialogs.open<boolean>(TranslationForm, { data: targets, width: '44rem' }).closed.subscribe(saved => {
      if (saved) {
        this.showChanged();
      }
    });
  }
}

function languagesOf({ values, missingLanguages }: TranslationKeyDetails): string[] {
  const languages = new Set([...values.map(({ language }) => language), ...missingLanguages]);
  return [...languages].sort((a, b) => a.localeCompare(b));
}

function targetsOf(entry: TranslationKeyDetails): EditTarget[] {
  return languagesOf(entry).map(language => {
    const value = entry.values.find(value => value.language === language);
    return {
      key: entry.key,
      language,
      defaultValue: value?.defaultValue ?? null,
      effectiveValue: value?.effectiveValue ?? null,
      version: value?.version ?? null,
    };
  });
}

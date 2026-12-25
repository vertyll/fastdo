import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroEllipsisVertical, heroPlus } from '@ng-icons/heroicons/outline';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiEmptyState } from '@vertyll/ui/empty-state';
import { UiFilter, UiFilterBar } from '@vertyll/ui/filter';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiLoading } from '@vertyll/ui/loading';
import { UiMenu, UiMenuItem, UiMenuTrigger } from '@vertyll/ui/menu';
import { querySignal } from '@vertyll/ui/router';
import { UiScrollArea } from '@vertyll/ui/scroll-area';
import { UiTable, UiTableActions, UiTableBar, UiTableCell, UiTableSort, UiTableSticky } from '@vertyll/ui/table';
import { RowsSkeleton } from '../shared/components/rows-skeleton';
import { Avatar } from '../shared/components/avatar';
import { LoadFailed } from '../shared/components/load-failed';
import { Paginator } from '../shared/components/paginator';
import { SearchField } from '../shared/components/search-field';
import { ProjectRolePermissionEnum } from '../shared/enums/project-role-permission.enum';
import { AppDatePipe } from '../shared/pipes/app-date-pipe';
import { Confirmations } from '../shared/services/confirmations';
import { Language } from '../shared/services/language';
import { Messages } from '../shared/services/messages';
import { refreshable } from '../shared/services/page-refresh';
import { latest } from '../shared/utils/latest';
import { keepFilters, keepWithinPages, pageQuery, sortQuery } from '../shared/utils/list-query';
import { ProjectTypeApi } from './data-access/project-type-api';
import { ProjectsApi } from './data-access/projects-api';
import { ProjectListItem, ProjectSortFieldEnum } from './defs/project.defs';

const MINE = 'me';

const SORT_FIELDS: Record<string, ProjectSortFieldEnum> = {
  name: ProjectSortFieldEnum.NAME,
  created: ProjectSortFieldEnum.CREATED_AT,
};

@Component({
  selector: 'app-project-list-page',
  imports: [
    RowsSkeleton,
    AppDatePipe,
    Avatar,
    LoadFailed,
    NgIconComponent,
    Paginator,
    RouterLink,
    SearchField,
    TranslatePipe,
    UiButton,
    UiEmptyState,
    UiFilter,
    UiFilterBar,
    UiLoading,
    UiMenu,
    UiMenuItem,
    UiMenuTrigger,
    UiPageHeader,
    UiScrollArea,
    UiTable,
    UiTableActions,
    UiTableBar,
    UiTableCell,
    UiTableSort,
    UiTableSticky,
  ],
  viewProviders: [provideIcons({ heroEllipsisVertical, heroPlus })],
  templateUrl: './project-list-page.html',
  styleUrl: './project-list-page.css',
})
export class ProjectListPage {
  private readonly api = inject(ProjectsApi);
  private readonly typesApi = inject(ProjectTypeApi);
  private readonly language = inject(Language);
  private readonly translate = inject(TranslateService);
  private readonly confirmations = inject(Confirmations);
  private readonly messages = inject(Messages);

  protected readonly find = querySignal('find', { replaceUrl: true });
  protected readonly type = querySignal('type');
  protected readonly owner = querySignal('owner', { isValid: value => value === MINE });
  protected readonly sorting = sortQuery(Object.keys(SORT_FIELDS));
  protected readonly paging = pageQuery();
  protected readonly narrowed = computed(() => [this.find(), this.type(), this.owner()].some(Boolean));

  private readonly types = rxResource({
    params: () => this.language.current(),
    stream: () => this.typesApi.getAll(),
  });
  protected readonly typeOptions = computed(() =>
    (this.types.hasValue() ? this.types.value() : []).map(({ id, name }) => ({ value: id, label: name })),
  );
  protected readonly ownerships = computed(() => [
    { value: MINE, label: this.translate.instant('interface.project.owned_by_me') },
  ]);
  protected readonly typeNames = computed(
    () => new Map(this.typeOptions().map(({ value, label }) => [value, label] as const)),
  );

  protected readonly resource = rxResource({
    params: () => {
      const sort = this.sorting.sort();
      return {
        ...(this.find() && { searchTerm: this.find() }),
        ...(this.type() && { typeId: this.type() }),
        onlyActive: true,
        ...(this.owner() && { ownedOnly: true }),
        sortBy: sort ? SORT_FIELDS[sort.column] : ProjectSortFieldEnum.UPDATED_AT,
        sortDescending: sort ? sort.direction === 'descending' : true,
        page: this.paging.page() - 1,
        size: this.paging.size(),
      };
    },
    stream: ({ params }) => this.api.getAll(params),
  });
  protected readonly page = latest(this.resource);

  constructor() {
    refreshable(this.resource);
    keepFilters('projects');
    keepWithinPages(
      this.paging,
      computed(() => this.page()?.pagination.totalPages ?? 0),
    );
  }

  protected choose(filter: { set(value: string): void }, value: string): void {
    filter.set(value);
    this.paging.set(1);
  }

  protected clear(): void {
    [this.find, this.type, this.owner].forEach(filter => filter.set(''));
    this.paging.set(1);
  }

  protected edits(project: ProjectListItem): boolean {
    return project.permissions.includes(ProjectRolePermissionEnum.EDIT_PROJECT);
  }

  protected deletes(project: ProjectListItem): boolean {
    return project.permissions.includes(ProjectRolePermissionEnum.DELETE_PROJECT);
  }

  protected async delete(project: ProjectListItem): Promise<void> {
    if (
      await this.confirmations.destructive('interface.project.delete', 'interface.project.delete_text', {
        name: project.name,
      })
    ) {
      this.api.delete(project.id, project.version).subscribe({
        next: () => {
          this.messages.success('interface.project.delete_success');
          this.resource.reload();
        },
        error: () => {},
      });
    }
  }
}

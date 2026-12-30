import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroPencilSquare } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiFilterBar } from '@vertyll/ui/filter';
import { UiBadge } from '@vertyll/ui/badge';
import { UiButton } from '@vertyll/ui/button';
import { UiDialogs } from '@vertyll/ui/dialog';
import { UiEmptyState } from '@vertyll/ui/empty-state';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiLoading } from '@vertyll/ui/loading';
import { querySignal } from '@vertyll/ui/router';
import { UiScrollArea } from '@vertyll/ui/scroll-area';
import { UiTable, UiTableActions, UiTableBar, UiTableCell, UiTableSticky } from '@vertyll/ui/table';
import { UiTooltip } from '@vertyll/ui/tooltip';
import { RowsSkeleton } from '../shared/components/rows-skeleton';
import { LoadFailed } from '../shared/components/load-failed';
import { Paginator } from '../shared/components/paginator';
import { SearchField } from '../shared/components/search-field';
import { refreshable } from '../shared/services/page-refresh';
import { latest } from '../shared/utils/latest';
import { pageQuery } from '../shared/utils/list-query';
import { UserRoles } from './components/user-roles';
import { RoleAdminApi } from './data-access/role-admin-api';
import { AdminUser } from './admin-user';
import { nameOf } from './utils/admin-user';

@Component({
  selector: 'app-users-page',
  imports: [
    NgIconComponent,
    RowsSkeleton,
    UiFilterBar,
    LoadFailed,
    Paginator,
    SearchField,
    TranslatePipe,
    UiBadge,
    UiButton,
    UiEmptyState,
    UiLoading,
    UiPageHeader,
    UiScrollArea,
    UiTable,
    UiTableActions,
    UiTableBar,
    UiTableCell,
    UiTableSticky,
    UiTooltip,
  ],
  viewProviders: [provideIcons({ heroPencilSquare })],
  templateUrl: './users-page.html',
  styleUrl: './admin-page.css',
})
export class UsersPage {
  private readonly api = inject(RoleAdminApi);
  private readonly dialogs = inject(UiDialogs);

  protected readonly nameOf = nameOf;
  protected readonly find = querySignal('find', { replaceUrl: true });
  protected readonly paging = pageQuery(() => this.page());

  protected readonly resource = rxResource({
    params: () => ({ page: this.paging.params(), find: this.find().trim() }),
    stream: ({ params }) => this.api.getUsers(params.page, params.find || undefined),
  });
  private readonly page = latest(this.resource);
  protected readonly users = computed(() => this.page()?.items);
  protected readonly total = computed(() => this.page()?.total ?? 0);

  constructor() {
    refreshable(this.resource);
  }

  protected search(text: string): void {
    this.find.set(text);
    this.paging.set(1);
  }

  protected editRoles(user: AdminUser): void {
    this.dialogs.open<boolean>(UserRoles, { data: user }).closed.subscribe(changed => {
      if (changed) {
        this.resource.reload();
      }
    });
  }
}

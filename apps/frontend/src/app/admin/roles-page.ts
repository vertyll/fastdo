import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroEllipsisVertical } from '@ng-icons/heroicons/outline';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiBadge } from '@vertyll/ui/badge';
import { UiButton } from '@vertyll/ui/button';
import { UiDialogs } from '@vertyll/ui/dialog';
import { UiEmptyState } from '@vertyll/ui/empty-state';
import { UiFilter, UiFilterBar } from '@vertyll/ui/filter';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiLoading } from '@vertyll/ui/loading';
import { UiMenu, UiMenuItem, UiMenuTrigger } from '@vertyll/ui/menu';
import { querySignal } from '@vertyll/ui/router';
import { UiScrollArea } from '@vertyll/ui/scroll-area';
import { UiTable, UiTableActions, UiTableBar, UiTableCell, UiTableSticky } from '@vertyll/ui/table';
import { UiTooltip } from '@vertyll/ui/tooltip';
import { forkJoin } from 'rxjs';
import { RowsSkeleton } from '../shared/components/rows-skeleton';
import { LoadFailed } from '../shared/components/load-failed';
import { Paginator } from '../shared/components/paginator';
import { SearchField } from '../shared/components/search-field';
import { Confirmations } from '../shared/services/confirmations';
import { Messages } from '../shared/services/messages';
import { refreshable } from '../shared/services/page-refresh';
import { latest } from '../shared/utils/latest';
import { keepWithinPages, pageQuery } from '../shared/utils/list-query';
import { RoleForm, RoleFormData } from './components/role-form';
import { RoleAdminApi } from './data-access/role-admin-api';
import { Role, RoleScope } from './defs/role.defs';

const SCOPES: readonly { readonly value: RoleScope; readonly key: string }[] = [
  { value: 'GLOBAL', key: 'interface.admin.scope_global' },
  { value: 'PROJECT', key: 'interface.admin.scope_project' },
];

/** How many permissions a row names before it only counts the rest. */
const MOST_PERMISSIONS = 3;

@Component({
  selector: 'app-roles-page',
  imports: [
    RowsSkeleton,
    LoadFailed,
    NgIconComponent,
    Paginator,
    SearchField,
    TranslatePipe,
    UiBadge,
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
    UiTableSticky,
    UiTooltip,
  ],
  viewProviders: [provideIcons({ heroEllipsisVertical })],
  templateUrl: './roles-page.html',
  styleUrl: './admin-page.css',
})
export class RolesPage {
  private readonly api = inject(RoleAdminApi);
  private readonly dialogs = inject(UiDialogs);
  private readonly confirmations = inject(Confirmations);
  private readonly messages = inject(Messages);
  private readonly translate = inject(TranslateService);

  protected readonly find = querySignal('find', { replaceUrl: true });
  protected readonly scope = querySignal('scope', { isValid: value => SCOPES.some(scope => scope.value === value) });
  protected readonly narrowed = computed(() => this.find() !== '' || this.scope() !== '');
  protected readonly scopes = computed(() =>
    SCOPES.map(({ value, key }) => ({ value, label: this.translate.instant(key) })),
  );

  protected readonly resource = rxResource({
    stream: () => forkJoin({ roles: this.api.getRoles(), modules: this.api.getPermissionModules() }),
  });
  protected readonly loaded = latest(this.resource);

  protected readonly roles = computed(() => {
    const text = this.find().trim().toLowerCase();
    const scope = this.scope();
    return (this.loaded()?.roles ?? []).filter(
      role =>
        (!scope || role.scope === scope) &&
        [role.name, this.describe(role), ...role.permissions].some(value => value.toLowerCase().includes(text)),
    );
  });

  protected readonly mostPermissions = MOST_PERMISSIONS;
  protected readonly paging = pageQuery();
  /** There are few roles and they come all at once, so the pages are cut here. */
  protected readonly shown = computed(() => {
    const start = (this.paging.page() - 1) * this.paging.size();
    return this.roles().slice(start, start + this.paging.size());
  });

  constructor() {
    refreshable(this.resource);
    keepWithinPages(
      this.paging,
      computed(() => Math.ceil(this.roles().length / this.paging.size())),
    );
  }

  /** What a role is for: one that comes with FastDo has the key of a translation there. */
  protected describe({ description, system }: Role): string {
    return description && system ? this.translate.instant(description) : (description ?? '');
  }

  protected search(text: string): void {
    this.find.set(text);
    this.paging.set(1);
  }

  protected narrow(scope: string): void {
    this.scope.set(scope);
    this.paging.set(1);
  }

  protected clear(): void {
    this.search('');
    this.scope.set('');
  }

  protected edit(role: Role | null): void {
    const data: RoleFormData = { role, modules: this.loaded()?.modules ?? [] };
    this.dialogs.open<boolean>(RoleForm, { data, width: '44rem' }).closed.subscribe(saved => {
      if (saved) {
        this.resource.reload();
      }
    });
  }

  protected async delete(role: Role): Promise<void> {
    if (
      await this.confirmations.destructive('interface.admin.delete_role_title', 'interface.admin.delete_role_message', {
        name: role.name,
      })
    ) {
      this.api.deleteRole(role.name).subscribe({
        next: () => {
          this.messages.success('interface.admin.role_deleted');
          this.resource.reload();
        },
        error: () => {},
      });
    }
  }
}

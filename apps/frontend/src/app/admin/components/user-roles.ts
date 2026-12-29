import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiCheckbox, UiChoice, UiFieldset } from '@vertyll/ui/choice';
import { UiDialog } from '@vertyll/ui/dialog';
import { UiLoading } from '@vertyll/ui/loading';
import { concat, finalize, toArray } from 'rxjs';
import { LoadFailed } from '../../shared/components/load-failed';
import { RoleAdminApi } from '../data-access/role-admin-api';
import { AdminUser } from '../admin-user';
import { Role } from '../role';
import { nameOf } from '../utils/admin-user';
import { toggled } from '../../shared/utils/toggled';

/** Gives a person roles in the whole of FastDo, and takes them away. */
@Component({
  selector: 'app-user-roles',
  imports: [LoadFailed, TranslatePipe, UiButton, UiCheckbox, UiChoice, UiDialog, UiFieldset, UiLoading],
  templateUrl: './user-roles.html',
})
export class UserRoles {
  private readonly api = inject(RoleAdminApi);

  protected readonly user = inject<AdminUser>(DIALOG_DATA);
  protected readonly dialog = inject<DialogRef<boolean>>(DialogRef);
  protected readonly name = nameOf(this.user);
  protected readonly saving = signal(false);
  protected readonly resource = rxResource({ stream: () => this.api.getRoles('GLOBAL') });
  protected readonly chosen = signal<ReadonlySet<string>>(new Set(this.user.roles));

  protected toggle(role: string): void {
    this.chosen.update(chosen => toggled(chosen, role));
  }

  protected save(roles: readonly Role[]): void {
    const chosen = this.chosen();
    // One after another, as each of them changes the version of the account.
    const changes = roles
      .filter(({ name }) => chosen.has(name) !== this.user.roles.includes(name))
      .map(({ name }) =>
        chosen.has(name)
          ? this.api.assignRole(this.user.id, name, null)
          : this.api.removeRole(this.user.id, name, null),
      );
    this.saving.set(true);
    concat(...changes)
      .pipe(
        toArray(),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({ next: () => this.dialog.close(true), error: () => this.dialog.close(true) });
  }
}

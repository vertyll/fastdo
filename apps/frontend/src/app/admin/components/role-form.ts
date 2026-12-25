import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, computed, ElementRef, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { UiAlert } from '@vertyll/ui/alert';
import { UiButton } from '@vertyll/ui/button';
import { UiCheckbox, UiChoice, UiFieldset } from '@vertyll/ui/choice';
import { UiDialog } from '@vertyll/ui/dialog';
import { UiField, UiInput } from '@vertyll/ui/field';
import { UiFormGrid, UiFormWide } from '@vertyll/ui/form-layout';
import { UiSelect } from '@vertyll/ui/select';
import { finalize } from 'rxjs';
import { FieldErrorPipe } from '../../shared/pipes/field-error-pipe';
import { Messages } from '../../shared/services/messages';
import { showInvalid, showServerErrors } from '../../shared/utils/form-errors';
import { RoleAdminApi } from '../data-access/role-admin-api';
import { PermissionModule, Role, RoleScope } from '../defs/role.defs';
import { toggled } from '../../shared/utils/toggled';

export interface RoleFormData {
  readonly role: Role | null;
  readonly modules: readonly PermissionModule[];
}

const NAME = /^[A-Za-z]\w*$/;

/** A new role, or the change of what one allows: its name and scope are fixed once it exists. */
@Component({
  selector: 'app-role-form',
  imports: [
    FieldErrorPipe,
    ReactiveFormsModule,
    TranslatePipe,
    UiAlert,
    UiButton,
    UiCheckbox,
    UiChoice,
    UiDialog,
    UiField,
    UiFieldset,
    UiFormGrid,
    UiFormWide,
    UiInput,
    UiSelect,
  ],
  templateUrl: './role-form.html',
  styleUrl: './role-form.css',
})
export class RoleForm {
  private readonly api = inject(RoleAdminApi);
  private readonly messages = inject(Messages);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly data = inject<RoleFormData>(DIALOG_DATA);
  protected readonly dialog = inject<DialogRef<boolean>>(DialogRef);
  protected readonly saving = signal(false);
  protected readonly scopes = [
    { value: 'GLOBAL', label: 'interface.admin.scope_global' },
    { value: 'PROJECT', label: 'interface.admin.scope_project' },
  ];

  protected readonly form = new FormGroup({
    name: new FormControl(
      { value: this.data.role?.name ?? '', disabled: this.data.role !== null },
      {
        nonNullable: true,
        validators: [
          Validators.required,
          ({ value }) => (!value || NAME.test(value) ? null : { name: 'interface.admin.role_name_invalid' }),
        ],
      },
    ),
    scope: new FormControl<RoleScope>(
      { value: this.data.role?.scope ?? 'GLOBAL', disabled: this.data.role !== null },
      { nonNullable: true },
    ),
    description: new FormControl(this.data.role?.description ?? '', { nonNullable: true }),
  });
  private readonly scope = toSignal(this.form.controls.scope.valueChanges, {
    initialValue: this.form.controls.scope.value,
  });

  protected readonly permissions = signal<ReadonlySet<string>>(new Set(this.data.role?.permissions));

  /** Only what a role of this scope can allow. */
  protected readonly modules = computed(() =>
    this.data.modules
      .map(({ module, permissions }) => ({
        module,
        permissions: permissions.filter(({ scope }) => scope === this.scope()),
      }))
      .filter(({ permissions }) => permissions.length > 0),
  );

  protected all({ permissions }: PermissionModule): boolean {
    return permissions.every(({ name }) => this.permissions().has(name));
  }

  protected some({ permissions }: PermissionModule): boolean {
    return permissions.some(({ name }) => this.permissions().has(name));
  }

  protected toggle(name: string): void {
    this.permissions.update(chosen => toggled(chosen, name));
  }

  protected toggleAll(module: PermissionModule): void {
    const names = module.permissions.map(({ name }) => name);
    const without = [...this.permissions()].filter(name => !names.includes(name));
    this.permissions.set(new Set(this.all(module) ? without : [...without, ...names]));
  }

  protected save(): void {
    if (this.form.invalid) {
      showInvalid(this.form, this.host);
      return;
    }
    const { name, scope, description } = this.form.getRawValue();
    const allowed = new Set(this.modules().flatMap(module => module.permissions.map(permission => permission.name)));
    const payload = {
      description: description.trim() || null,
      permissions: [...this.permissions()].filter(permission => allowed.has(permission)),
    };
    const { role } = this.data;
    this.saving.set(true);
    (role
      ? this.api.updateRole(role.name, payload, role.version)
      : this.api.createRole({ ...payload, name: name.trim().toUpperCase(), scope })
    )
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.messages.success('interface.admin.role_saved');
          this.dialog.close(true);
        },
        error: (error: unknown) => showServerErrors(this.form, error),
      });
  }
}

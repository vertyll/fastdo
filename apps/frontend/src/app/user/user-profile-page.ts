import { Component, computed, ElementRef, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { UiBadge } from '@vertyll/ui/badge';
import { UiButton } from '@vertyll/ui/button';
import { UiField, UiInput } from '@vertyll/ui/field';
import { UiFormActions, UiFormGrid, UiFormSection, UiFormWide } from '@vertyll/ui/form-layout';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiDetails } from '@vertyll/ui/list';
import { UiListPipe } from '@vertyll/ui/pipes';
import { UiLoading } from '@vertyll/ui/loading';
import { finalize } from 'rxjs';
import { KeycloakAccount } from '../core/keycloak';
import { ImageField } from '../file/components/image-field';
import { FileScopeEnum } from '../file/defs/file.defs';
import { LoadFailed } from '../shared/components/load-failed';
import { AppDatePipe } from '../shared/pipes/app-date-pipe';
import { FieldErrorPipe } from '../shared/pipes/field-error-pipe';
import { Language } from '../shared/services/language';
import { Messages } from '../shared/services/messages';
import { showInvalid, showServerErrors } from '../shared/utils/form-errors';
import { CurrentUser } from './data-access/current-user';
import { User } from './defs/user.defs';
import { referenceTo } from '../shared/utils/object-reference';

type ProfileForm = FormGroup<{
  first_name: FormControl<string>;
  last_name: FormControl<string>;
  phone_number: FormControl<string>;
  address: FormControl<string>;
  avatarFileId: FormControl<string | null>;
}>;

@Component({
  selector: 'app-user-profile-page',
  imports: [
    AppDatePipe,
    FieldErrorPipe,
    ImageField,
    LoadFailed,
    ReactiveFormsModule,
    TranslatePipe,
    UiBadge,
    UiButton,
    UiDetails,
    UiField,
    UiFormActions,
    UiFormGrid,
    UiFormSection,
    UiFormWide,
    UiInput,
    UiListPipe,
    UiPageHeader,
    UiLoading,
  ],
  templateUrl: './user-profile-page.html',
  styleUrl: './user-profile-page.css',
})
export class UserProfilePage {
  private readonly messages = inject(Messages);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly users = inject(CurrentUser);
  protected readonly account = inject(KeycloakAccount);
  protected readonly language = inject(Language);
  protected readonly scopes = FileScopeEnum;
  protected readonly saving = signal(false);

  /** The form of the profile as the server has it, made anew after a save. */
  protected readonly form = computed(() => {
    const user = this.users.user();
    return user ? profileForm(user) : undefined;
  });

  /** `null` when Keycloak could not be asked. */
  protected readonly security = rxResource({ stream: () => this.account.securitySettings() });

  protected save(form: ProfileForm): void {
    if (form.invalid) {
      showInvalid(form, this.host);
      return;
    }
    const { first_name, last_name, phone_number, address, avatarFileId } = form.getRawValue();
    this.saving.set(true);
    this.users
      .updateProfile({
        first_name: first_name.trim(),
        last_name: last_name.trim(),
        phone_number: phone_number.trim() || null,
        address: address.trim() || null,
        // Left out, the picture stays as it is.
        ...(form.controls.avatarFileId.dirty && { avatar: referenceTo(avatarFileId) }),
      })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => this.messages.success('interface.profile.updateSuccess'),
        error: (error: unknown) => showServerErrors(form, error),
      });
  }
}

function profileForm(user: User): ProfileForm {
  return new FormGroup({
    first_name: new FormControl(user.first_name, { nonNullable: true, validators: Validators.required }),
    last_name: new FormControl(user.last_name, { nonNullable: true, validators: Validators.required }),
    phone_number: new FormControl(user.phone_number ?? '', { nonNullable: true }),
    address: new FormControl(user.address ?? '', { nonNullable: true }),
    avatarFileId: new FormControl(user.avatar?.id ?? null),
  });
}

import { Component, computed, ElementRef, inject, linkedSignal, signal, viewChild } from '@angular/core';
import { rxResource, takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroTrash } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiField, UiInput } from '@vertyll/ui/field';
import { UiFormSection } from '@vertyll/ui/form-layout';
import { UiList, UiListItem } from '@vertyll/ui/list';
import { UiLoadMore } from '@vertyll/ui/load-more';
import { UiScrollArea } from '@vertyll/ui/scroll-area';
import { UiSelect } from '@vertyll/ui/select';
import { finalize, map, merge, switchMap } from 'rxjs';
import { AuthStore } from '../../core/auth/auth-store';
import { Avatar } from '../../shared/components/avatar';
import { SearchField } from '../../shared/components/search-field';
import { ProjectRolePermissionEnum } from '../../shared/enums/project-role-permission.enum';
import { FieldErrorPipe } from '../../shared/pipes/field-error-pipe';
import { Confirmations } from '../../shared/services/confirmations';
import { Language } from '../../shared/services/language';
import { Messages } from '../../shared/services/messages';
import { showInvalid, showServerErrors } from '../../shared/utils/form-errors';
import { ProjectRoleApi } from '../data-access/project-role-api';
import { ProjectsApi } from '../data-access/projects-api';
import { ProjectMember } from '../defs/project.defs';
import { ProjectSpace } from '../project-space';

/** So many people are seen at a glance, without a search. */
const FEW = 10;
/** How many rows are added at a time: each has a list of roles of its own. */
const PART = 20;

/** Who works on the project and as whom, and the invitation of others. */
@Component({
  selector: 'app-project-members',
  imports: [
    Avatar,
    FieldErrorPipe,
    NgIconComponent,
    ReactiveFormsModule,
    SearchField,
    TranslatePipe,
    UiButton,
    UiField,
    UiFormSection,
    UiInput,
    UiList,
    UiListItem,
    UiLoadMore,
    UiScrollArea,
    UiSelect,
  ],
  viewProviders: [provideIcons({ heroTrash })],
  templateUrl: './project-members.html',
  styleUrl: './project-members.css',
})
export class ProjectMembers {
  private readonly api = inject(ProjectsApi);
  private readonly rolesApi = inject(ProjectRoleApi);
  private readonly auth = inject(AuthStore);
  private readonly language = inject(Language);
  private readonly confirmations = inject(Confirmations);
  private readonly messages = inject(Messages);
  private readonly invitation = viewChild<string, ElementRef<HTMLElement>>('invitation', { read: ElementRef });

  private readonly list = viewChild(UiScrollArea);

  protected readonly space = inject(ProjectSpace);
  protected readonly manages = computed(() => this.space.can(ProjectRolePermissionEnum.MANAGE_MEMBERS));
  protected readonly invites = computed(() => this.space.can(ProjectRolePermissionEnum.INVITE_USERS));
  protected readonly sending = signal(false);

  protected readonly few = FEW;
  protected readonly query = signal('');
  protected readonly found = computed(() => {
    const query = this.query().trim().toLocaleLowerCase();
    return this.space
      .members()
      .filter(({ user: { display_name, email } }) => `${display_name} ${email}`.toLocaleLowerCase().includes(query));
  });
  private readonly count = linkedSignal({ source: this.query, computation: () => PART });
  protected readonly shown = computed(() => this.found().slice(0, this.count()));

  private readonly roles = rxResource({
    params: () => this.language.current(),
    stream: () => this.rolesApi.getAll(),
  });
  protected readonly roleOptions = computed(() =>
    (this.roles.hasValue() ? this.roles.value() : []).map(({ id, name, description }) => ({
      value: id,
      label: name,
      description: description ?? undefined,
    })),
  );

  /** The role of each member as it is chosen: made anew with the members, so a refused change goes back. */
  private readonly memberRoles = computed(
    () => new Map(this.space.members().map(member => [member, new FormControl(member.role.id, { nonNullable: true })])),
  );

  protected readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, control => this.newcomer(control)],
    }),
    roleId: new FormControl<string | null>(null, Validators.required),
  });

  constructor() {
    toObservable(this.memberRoles)
      .pipe(
        switchMap(roles =>
          merge(...[...roles].map(([member, role]) => role.valueChanges.pipe(map(roleId => ({ member, roleId }))))),
        ),
        takeUntilDestroyed(),
      )
      .subscribe(({ member, roleId }) => this.changeRole(member, roleId));
  }

  /** What was found is read from its start, however far the list was scrolled. */
  protected search(query: string): void {
    this.query.set(query);
    this.list()?.scrollTo({ top: 0 });
  }

  protected showMore(): void {
    this.count.update(count => count + PART);
  }

  /** The owner keeps the project, and nobody changes their own role. */
  protected changes(member: ProjectMember): boolean {
    return this.manages() && member.user.id !== this.auth.userId() && member.user.id !== this.space.project()?.owner.id;
  }

  protected roleOf(member: ProjectMember): FormControl<string> {
    return this.memberRoles().get(member)!;
  }

  protected async remove(member: ProjectMember): Promise<void> {
    const name = member.user.display_name || member.user.email;
    if (
      await this.confirmations.destructive(
        'interface.project.removeMember',
        'interface.project.removeMemberText',
        { name },
        'interface.basic.remove',
      )
    ) {
      this.api
        .removeMember(member)
        .pipe(finalize(() => this.space.reload()))
        .subscribe({ next: () => this.messages.success('interface.project.memberRemoved'), error: () => {} });
    }
  }

  protected invite(directive: FormGroupDirective): void {
    const host = this.invitation()?.nativeElement;
    if (this.form.invalid) {
      if (host) {
        showInvalid(this.form, host);
      }
      return;
    }
    const { email, roleId } = this.form.getRawValue();
    this.sending.set(true);
    this.api
      .invite(this.space.projectId(), email.trim(), roleId)
      .pipe(finalize(() => this.sending.set(false)))
      .subscribe({
        next: () => {
          this.messages.success('interface.project.invited', { email: email.trim() });
          directive.resetForm();
        },
        error: (error: unknown) => showServerErrors(this.form, error),
      });
  }

  private changeRole(member: ProjectMember, roleId: string): void {
    if (roleId !== member.role.id) {
      this.api
        .changeMemberRole(member, roleId)
        .pipe(finalize(() => this.space.reload()))
        .subscribe({ next: () => this.messages.success('interface.project.roleChanged'), error: () => {} });
    }
  }

  private newcomer({ value }: AbstractControl<string>): ValidationErrors | null {
    const email = value.trim().toLowerCase();
    const member = this.space.members().some(known => known.user.email.toLowerCase() === email);
    return member ? { member: 'interface.project.alreadyMember' } : null;
  }
}

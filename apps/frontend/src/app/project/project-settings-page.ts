import { Component, computed, ElementRef, inject, signal, untracked } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiFormActions, UiFormSection } from '@vertyll/ui/form-layout';
import { finalize, switchMap } from 'rxjs';
import { ProjectRolePermissionEnum } from '../shared/enums/project-role-permission.enum';
import { Confirmations } from '../shared/services/confirmations';
import { Messages } from '../shared/services/messages';
import { showInvalid, showServerErrors } from '../shared/utils/form-errors';
import { ProjectFields } from './components/project-fields';
import { ProjectMembers } from './components/project-members';
import { ProjectSaver } from './data-access/project-saver';
import { ProjectsApi } from './data-access/projects-api';
import { ProjectSpace } from './project-space';
import { ProjectForm, projectForm } from './utils/project-form';

@Component({
  selector: 'app-project-settings-page',
  imports: [ProjectFields, ProjectMembers, ReactiveFormsModule, TranslatePipe, UiButton, UiFormActions, UiFormSection],
  templateUrl: './project-settings-page.html',
  styleUrl: './project-form.css',
})
export class ProjectSettingsPage {
  private readonly saver = inject(ProjectSaver);
  private readonly api = inject(ProjectsApi);
  private readonly router = inject(Router);
  private readonly messages = inject(Messages);
  private readonly confirmations = inject(Confirmations);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly space = inject(ProjectSpace);
  protected readonly saving = signal(false);
  protected readonly deletes = computed(() => this.space.can(ProjectRolePermissionEnum.DELETE_PROJECT));

  /** What the form is made of, as one text, so that it is made anew only when some of it has changed. */
  private readonly stored = computed(() =>
    JSON.stringify([this.space.project(), this.space.statuses(), this.space.categories()]),
  );

  /** The form of the project as the server has it. A change of the members leaves what is being typed alone. */
  protected readonly form = computed(() => {
    this.stored();
    return untracked(() => projectForm(this.space.project(), this.space.statuses(), this.space.categories()));
  });

  protected save(form: ProjectForm): void {
    const details = this.space.details();
    if (!details) {
      return;
    }
    if (form.invalid) {
      showInvalid(form, this.host);
      return;
    }
    this.saving.set(true);
    this.saver
      .update(form, details)
      .pipe(
        switchMap(({ id }) => this.saver.saveLabels(id, form, details)),
        finalize(() => {
          this.saving.set(false);
          this.space.reload();
        }),
      )
      .subscribe({
        next: () => this.messages.success('interface.project.update_success'),
        error: (error: unknown) => showServerErrors(form, error),
      });
  }

  protected async delete(): Promise<void> {
    const project = this.space.project();
    if (
      project &&
      (await this.confirmations.destructive('interface.project.delete', 'interface.project.delete_text', {
        name: project.name,
      }))
    ) {
      this.api.delete(project.id, project.version).subscribe({
        next: () => {
          this.messages.success('interface.project.delete_success');
          void this.router.navigate(['/projects']);
        },
        error: () => {},
      });
    }
  }
}

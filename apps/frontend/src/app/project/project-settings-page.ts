import { Component, computed, ElementRef, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiFormActions, UiFormSection } from '@vertyll/ui/form-layout';
import { UiLoading } from '@vertyll/ui/loading';
import { finalize, switchMap } from 'rxjs';
import { ProjectRolePermissionEnum } from '../shared/enums/project-role-permission.enum';
import { Confirmations } from '../shared/services/confirmations';
import { Messages } from '../shared/services/messages';
import { showInvalid, showServerErrors } from '../shared/utils/form-errors';
import { LoadFailed } from '../shared/components/load-failed';
import { latest } from '../shared/utils/latest';
import { ProjectFields } from './components/project-fields';
import { ProjectMembers } from './components/project-members';
import { ProjectSaver } from './data-access/project-saver';
import { ProjectsApi } from './data-access/projects-api';
import { ProjectSpace } from './project-space';
import { ProjectForm, projectForm } from './utils/project-form';

@Component({
  selector: 'app-project-settings-page',
  imports: [
    LoadFailed,
    UiLoading,
    ProjectFields,
    ProjectMembers,
    ReactiveFormsModule,
    TranslatePipe,
    UiButton,
    UiFormActions,
    UiFormSection,
  ],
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

  // In every language at once, so choosing another one leaves what is being typed alone.
  protected readonly resource = rxResource({
    params: () => this.space.projectId() || undefined,
    stream: ({ params }) => this.api.getForm(params),
  });
  private readonly draft = latest(this.resource);

  protected readonly form = computed(() => {
    const draft = this.draft();
    return draft && projectForm(draft);
  });

  protected save(form: ProjectForm): void {
    const draft = this.draft();
    if (!draft) {
      return;
    }
    if (form.invalid) {
      showInvalid(form, this.host);
      return;
    }
    this.saving.set(true);
    this.saver
      .update(form, draft)
      .pipe(
        switchMap(({ id }) => this.saver.saveLabels(id, form, draft)),
        finalize(() => {
          this.saving.set(false);
          this.space.reload();
          this.resource.reload();
        }),
      )
      .subscribe({
        next: () => this.messages.success('interface.project.updateSuccess'),
        error: (error: unknown) => showServerErrors(form, error),
      });
  }

  protected async delete(): Promise<void> {
    const project = this.space.project();
    if (
      project &&
      (await this.confirmations.destructive('interface.project.delete', 'interface.project.deleteText', {
        name: project.name,
      }))
    ) {
      this.api.delete(project.id, project.version).subscribe({
        next: () => {
          this.messages.success('interface.project.deleteSuccess');
          void this.router.navigate(['/projects']);
        },
        error: () => {},
      });
    }
  }
}

import { Component, ElementRef, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { UiBreadcrumb, UiBreadcrumbItem } from '@vertyll/ui/breadcrumb';
import { UiButton } from '@vertyll/ui/button';
import { UiFormActions } from '@vertyll/ui/form-layout';
import { UiPageHeader } from '@vertyll/ui/layout';
import { finalize } from 'rxjs';
import { Messages } from '../shared/services/messages';
import { showInvalid, showServerErrors } from '../shared/utils/form-errors';
import { ProjectFields } from './components/project-fields';
import { ProjectSaver } from './data-access/project-saver';
import { Project } from './project';
import { StatusStageEnum } from './project-status';
import { projectForm, statusForm } from './utils/project-form';

/** The dictionary of only one language is loaded at a time, so the first names are here in all of them. */
const FIRST_NAMES: Record<StatusStageEnum, Record<string, string>> = {
  [StatusStageEnum.TODO]: { pl: 'Do zrobienia', en: 'To do' },
  [StatusStageEnum.IN_PROGRESS]: { pl: 'W toku', en: 'In progress' },
  [StatusStageEnum.DONE]: { pl: 'Gotowe', en: 'Done' },
};

/** The statuses a new project starts with, so that its board works at once. */
const FIRST_STATUSES = [
  { stage: StatusStageEnum.TODO, color: '#64748B' },
  { stage: StatusStageEnum.IN_PROGRESS, color: '#3B82F6' },
  { stage: StatusStageEnum.DONE, color: '#10B981' },
];

@Component({
  selector: 'app-project-create-page',
  imports: [
    ProjectFields,
    ReactiveFormsModule,
    RouterLink,
    TranslatePipe,
    UiBreadcrumb,
    UiBreadcrumbItem,
    UiButton,
    UiFormActions,
    UiPageHeader,
  ],
  templateUrl: './project-create-page.html',
  styleUrl: './project-form.css',
})
export class ProjectCreatePage {
  private readonly saver = inject(ProjectSaver);
  private readonly router = inject(Router);
  private readonly messages = inject(Messages);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly saving = signal(false);
  protected readonly form = projectForm();

  constructor() {
    for (const { stage, color } of FIRST_STATUSES) {
      this.form.controls.statuses.push(statusForm({ names: FIRST_NAMES[stage], stage, color }));
    }
  }

  protected save(): void {
    if (this.form.invalid) {
      showInvalid(this.form, this.host);
      return;
    }
    this.saving.set(true);
    this.saver
      .create(this.form)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: project => this.saveLabels(project),
        error: (error: unknown) => showServerErrors(this.form, error),
      });
  }

  // The project exists by now, so whatever fails here is put right in its settings rather than by adding it again.
  private saveLabels(project: Project): void {
    this.saver.saveLabels(project.id, this.form, { statuses: [], categories: [] }).subscribe({
      next: () => {
        this.messages.success('interface.project.addSuccess');
        void this.router.navigate(['/projects', project.id]);
      },
      error: () => void this.router.navigate(['/projects', project.id, 'settings']),
    });
  }
}

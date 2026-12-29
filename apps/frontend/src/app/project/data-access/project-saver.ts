import { inject, Injectable } from '@angular/core';
import { concat, defaultIfEmpty, EMPTY, last, map, Observable, of, switchMap, toArray } from 'rxjs';
import { CreateProjectPayload, Project, ProjectDraft } from '../project';
import { ProjectCategoryDraft } from '../project-category';
import { ProjectStatusDraft } from '../project-status';
import { LabelForm, ProjectForm, StatusForm, translationsOf } from '../utils/project-form';
import { ProjectCategoryApi } from './project-category-api';
import { ProjectStatusApi } from './project-status-api';
import { ProjectsApi } from './projects-api';
import { referenceTo } from '../../shared/utils/object-reference';

/**
 * Saves the form of a project. The server keeps statuses and categories apart from the project, so each that was added,
 * changed or removed is a call of its own, one after another, and then the statuses are put in order.
 */
@Injectable({ providedIn: 'root' })
export class ProjectSaver {
  private readonly projects = inject(ProjectsApi);
  private readonly statuses = inject(ProjectStatusApi);
  private readonly categories = inject(ProjectCategoryApi);

  public create(form: ProjectForm): Observable<Project> {
    return this.projects.add(payloadOf(form));
  }

  public update(form: ProjectForm, { project }: ProjectDraft): Observable<Project> {
    return this.projects.update(project.id, payloadOf(form), project.version);
  }

  /** Saves the statuses and the categories of a project, given those it has. */
  public saveLabels(
    projectId: string,
    form: ProjectForm,
    existing: Pick<ProjectDraft, 'statuses' | 'categories'>,
  ): Observable<void> {
    const { statuses, categories } = form.controls;
    return concat(
      this.saveCategories(projectId, categories.controls, existing.categories),
      this.saveStatuses(projectId, statuses.controls, existing.statuses),
    ).pipe(
      last(null, null),
      map(() => undefined),
    );
  }

  private saveCategories(
    projectId: string,
    forms: readonly LabelForm[],
    existing: readonly ProjectCategoryDraft[],
  ): Observable<unknown> {
    const saved = forms.map(form => {
      const { id, names, color } = form.getRawValue();
      const known = existing.find(category => category.id === id);
      const payload = { color, translations: translationsOf(names, known?.translations) };
      if (!known) {
        return this.categories.create(projectId, payload);
      }
      return form.dirty
        ? this.categories.update(projectId, known.id, { ...payload, is_active: true }, known.version)
        : EMPTY;
    });
    const removed = missingFrom(forms, existing).map(({ id }) => this.categories.delete(projectId, id));
    return concat(...saved, ...removed);
  }

  private saveStatuses(
    projectId: string,
    forms: readonly StatusForm[],
    existing: readonly ProjectStatusDraft[],
  ): Observable<unknown> {
    const saved = forms.map(form => {
      const { id, names, color, stage } = form.getRawValue();
      const known = existing.find(status => status.id === id);
      const payload = { color, stage, translations: translationsOf(names, known?.translations) };
      if (!known) {
        return this.statuses.create(projectId, payload).pipe(map(status => status.id));
      }
      return form.dirty
        ? this.statuses
            .update(projectId, known.id, { ...payload, is_active: true }, known.version)
            .pipe(map(() => known.id))
        : of(known.id);
    });
    const removed = missingFrom(forms, existing).map(({ id }) => this.statuses.delete(projectId, id));
    return concat(...removed).pipe(
      defaultIfEmpty(undefined),
      last(),
      switchMap(() => concat(...saved)),
      toArray(),
      switchMap(ids => (sameOrder(ids, existing) ? EMPTY : this.statuses.reorder(projectId, ids))),
    );
  }
}

function payloadOf(form: ProjectForm): CreateProjectPayload {
  const {
    name,
    description,
    typeId,
    estimation_unit,
    hidden_work_log_enabled,
    work_log_description_required,
    iconFileId,
  } = form.getRawValue();
  return {
    name: name.trim(),
    description: description.trim() || null,
    type: referenceTo(typeId),
    estimation_unit,
    hidden_work_log_enabled,
    work_log_description_required,
    // Left out, the picture stays as it is.
    ...(form.controls.iconFileId.dirty && { icon: referenceTo(iconFileId) }),
  };
}

function missingFrom<T extends { readonly id: string }>(
  forms: readonly { readonly controls: Pick<LabelForm['controls'], 'id'> }[],
  existing: readonly T[],
): T[] {
  const kept = new Set(forms.map(form => form.controls.id.value));
  return existing.filter(({ id }) => !kept.has(id));
}

function sameOrder(ids: readonly string[], existing: readonly ProjectStatusDraft[]): boolean {
  const before = [...existing].sort((one, other) => one.position - other.position);
  return ids.length === before.length && ids.every((id, index) => id === before[index].id);
}

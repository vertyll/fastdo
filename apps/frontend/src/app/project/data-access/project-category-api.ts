import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpApi } from '../../shared/services/http-api';
import { ProjectCategoryDraft } from '../project-category';
import { Translation } from '../project-translation';

export interface CategoryPayload {
  color: string;
  translations: Translation[];
}

export type UpdateCategoryPayload = CategoryPayload & {
  is_active: boolean;
};

@Injectable({
  providedIn: 'root',
})
export class ProjectCategoryApi extends HttpApi {
  private path(projectId: string): string {
    return `${this.baseUrl}/projects/${projectId}/categories`;
  }

  public create(projectId: string, payload: CategoryPayload): Observable<ProjectCategoryDraft> {
    return this.http.post<ProjectCategoryDraft>(this.path(projectId), payload);
  }

  public update(
    projectId: string,
    categoryId: string,
    payload: UpdateCategoryPayload,
    version: number | null,
  ): Observable<ProjectCategoryDraft> {
    return this.http.put<ProjectCategoryDraft>(`${this.path(projectId)}/${categoryId}`, payload, {
      headers: this.ifMatch(version),
    });
  }

  public delete(projectId: string, categoryId: string): Observable<unknown> {
    return this.http.delete(`${this.path(projectId)}/${categoryId}`);
  }
}

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpApi } from '../../shared/services/http-api';
import { ProjectStatusDraft, StatusStageEnum } from '../project-status';
import { Translation } from '../project-translation';

export interface StatusPayload {
  color: string;
  stage: StatusStageEnum;
  translations: Translation[];
}

export type UpdateStatusPayload = StatusPayload & {
  is_active: boolean;
};

@Injectable({
  providedIn: 'root',
})
export class ProjectStatusApi extends HttpApi {
  private path(projectId: string): string {
    return `${this.baseUrl}/projects/${projectId}/statuses`;
  }

  public create(projectId: string, payload: StatusPayload): Observable<ProjectStatusDraft> {
    return this.http.post<ProjectStatusDraft>(this.path(projectId), payload);
  }

  public update(
    projectId: string,
    statusId: string,
    payload: UpdateStatusPayload,
    version: number | null,
  ): Observable<ProjectStatusDraft> {
    return this.http.put<ProjectStatusDraft>(`${this.path(projectId)}/${statusId}`, payload, {
      headers: this.ifMatch(version),
    });
  }

  public delete(projectId: string, statusId: string): Observable<unknown> {
    return this.http.delete(`${this.path(projectId)}/${statusId}`);
  }

  /** Puts all the statuses of the project in an order, which is that of the columns of its board. */
  public reorder(projectId: string, statusIds: string[]): Observable<unknown> {
    return this.http.put(`${this.path(projectId)}/order`, { status_ids: statusIds });
  }
}

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { WITH_TOTAL } from '../../shared/api-response';
import { HttpApi } from '../../shared/services/http-api';
import { ProjectSummary, ProjectWorkLog, ProjectWorkLogParams } from '../report';

@Injectable({
  providedIn: 'root',
})
export class ReportApi extends HttpApi {
  public getSummary(projectId: string): Observable<ProjectSummary> {
    return this.http.get<ProjectSummary>(`${this.baseUrl}/projects/${projectId}/summary`);
  }

  public getWorkLog(projectId: string, params: ProjectWorkLogParams): Observable<ProjectWorkLog> {
    return this.http.get<ProjectWorkLog>(`${this.baseUrl}/projects/${projectId}/work-log-entries`, {
      headers: WITH_TOTAL,
      params: { ...params },
    });
  }
}

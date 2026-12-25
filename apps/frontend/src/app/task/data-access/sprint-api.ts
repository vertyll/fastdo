import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpApi } from '../../shared/services/http-api';
import { Burndown, Sprint, SprintPayload } from '../defs/sprint.defs';
import { referenceTo } from '../../shared/utils/object-reference';

@Injectable({
  providedIn: 'root',
})
export class SprintApi extends HttpApi {
  public getAll(projectId: string): Observable<Sprint[]> {
    return this.http.get<Sprint[]>(`${this.baseUrl}/tasks/project/${projectId}/sprints`);
  }

  public create(projectId: string, payload: SprintPayload): Observable<Sprint> {
    return this.http.post<Sprint>(`${this.baseUrl}/tasks/project/${projectId}/sprints`, payload);
  }

  public update(sprint: Sprint, payload: SprintPayload): Observable<Sprint> {
    return this.http.put<Sprint>(this.addressOf(sprint), payload, { headers: this.ifMatch(sprint.version) });
  }

  public start(sprint: Sprint, startsOn: string, endsOn: string): Observable<Sprint> {
    return this.http.post<Sprint>(
      `${this.addressOf(sprint)}/start`,
      { startsOn, endsOn },
      { headers: this.ifMatch(sprint.version) },
    );
  }

  /** Ends the sprint; what is left in it goes to another sprint, or to the backlog when none is given. */
  public complete(sprint: Sprint, nextSprintId: string | null): Observable<Sprint> {
    return this.http.post<Sprint>(
      `${this.addressOf(sprint)}/complete`,
      { nextSprint: referenceTo(nextSprintId) },
      { headers: this.ifMatch(sprint.version) },
    );
  }

  public delete(sprint: Sprint): Observable<void> {
    return this.http.delete<void>(this.addressOf(sprint), { headers: this.ifMatch(sprint.version) });
  }

  public getBurndown(sprintId: string): Observable<Burndown> {
    return this.http.get<Burndown>(`${this.baseUrl}/tasks/sprints/${sprintId}/burndown`);
  }

  private addressOf(sprint: Sprint): string {
    return `${this.baseUrl}/tasks/sprints/${sprint.id}`;
  }
}

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiPaginatedResponse } from '../../shared/defs/api-response.defs';
import { HttpApi } from '../../shared/services/http-api';
import {
  CreateProjectPayload,
  GetAllProjectsSearchParams,
  Project,
  ProjectDetails,
  ProjectDraft,
  ProjectInvitation,
  ProjectListItem,
  ProjectMember,
  UpdateProjectPayload,
} from '../defs/project.defs';
import { referenceTo } from '../../shared/utils/object-reference';

const PROJECTS = '/projects';

@Injectable({
  providedIn: 'root',
})
export class ProjectsApi extends HttpApi {
  public getAll(searchParams?: GetAllProjectsSearchParams): Observable<ApiPaginatedResponse<ProjectListItem>> {
    return this.http.get<ApiPaginatedResponse<ProjectListItem>>(`${this.baseUrl}${PROJECTS}`, {
      params: { ...searchParams },
    });
  }

  public delete(projectId: string, version: number | null): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}${PROJECTS}/${projectId}`, {
      headers: this.ifMatch(version),
    });
  }

  public update(projectId: string, payload: UpdateProjectPayload, version: number | null): Observable<Project> {
    return this.http.put<Project>(`${this.baseUrl}${PROJECTS}/${projectId}`, payload, {
      headers: this.ifMatch(version),
    });
  }

  public add(payload: CreateProjectPayload): Observable<Project> {
    return this.http.post<Project>(`${this.baseUrl}${PROJECTS}`, payload);
  }

  public getByIdWithDetails(projectId: string): Observable<ProjectDetails> {
    return this.http.get<ProjectDetails>(`${this.baseUrl}${PROJECTS}/${projectId}/details`);
  }

  /** What the settings are filled from, with the statuses and the categories in every language. */
  public getForm(projectId: string): Observable<ProjectDraft> {
    return this.http.get<ProjectDraft>(`${this.baseUrl}${PROJECTS}/${projectId}/form`);
  }

  /** What the signed-in person may do in the project. */
  public getPermissions(projectId: string): Observable<string[]> {
    return this.http.get<string[]>(`${this.baseUrl}${PROJECTS}/${projectId}/users/me/permissions`);
  }

  public changeMemberRole(member: ProjectMember, roleId: string): Observable<ProjectMember> {
    return this.http.put<ProjectMember>(
      `${this.baseUrl}${PROJECTS}/${member.project.id}/users/${member.id}`,
      { role: { id: roleId } },
      { headers: this.ifMatch(member.version) },
    );
  }

  public removeMember(member: ProjectMember): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}${PROJECTS}/${member.project.id}/users/${member.id}`);
  }

  public invite(projectId: string, email: string, roleId: string | null): Observable<ProjectInvitation> {
    return this.http.post<ProjectInvitation>(`${this.baseUrl}${PROJECTS}/${projectId}/invitations`, {
      email,
      role: referenceTo(roleId),
    });
  }

  public getMyInvitations(): Observable<ProjectInvitation[]> {
    return this.http.get<ProjectInvitation[]>(`${this.baseUrl}${PROJECTS}/invitations/me`);
  }

  public acceptInvitation(body: { invitationId: string }): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}${PROJECTS}/invitations/accept`, body);
  }

  public rejectInvitation(body: { invitationId: string }): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}${PROJECTS}/invitations/reject`, body);
  }
}

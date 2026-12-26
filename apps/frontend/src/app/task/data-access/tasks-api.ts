import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiPaginatedResponse } from '../../shared/defs/api-response.defs';
import { HttpApi } from '../../shared/services/http-api';
import {
  AssignedTask,
  CommentPayload,
  CreateTaskPayload,
  GetAllTasksSearchParams,
  Task,
  TaskComment,
  TaskDetails,
  TaskLinkTypeEnum,
  TaskListItem,
  TaskPlacement,
  UpdateTaskPayload,
  WorkLogEntry,
  WorkLogPage,
  WorkLogPayload,
  WorkLogVisibility,
} from '../defs/task.defs';
import { referencesTo, referenceTo } from '../../shared/utils/object-reference';

const TASKS = '/tasks';

@Injectable({
  providedIn: 'root',
})
export class TasksApi extends HttpApi {
  public getAllByProjectId(
    projectId: string,
    searchParams: GetAllTasksSearchParams,
  ): Observable<ApiPaginatedResponse<TaskListItem>> {
    return this.http.get<ApiPaginatedResponse<TaskListItem>>(`${this.baseUrl}/projects/${projectId}/tasks`, {
      params: { ...searchParams },
    });
  }

  public getOne(taskId: string): Observable<TaskDetails> {
    return this.http.get<TaskDetails>(`${this.baseUrl}${TASKS}/${taskId}`);
  }

  public add(projectId: string, payload: CreateTaskPayload): Observable<Task> {
    return this.http.post<Task>(`${this.baseUrl}/projects/${projectId}/tasks`, payload);
  }

  public update(taskId: string, payload: UpdateTaskPayload, version: number | null): Observable<Task> {
    return this.http.put<Task>(`${this.baseUrl}${TASKS}/${taskId}`, payload, {
      headers: this.ifMatch(version),
    });
  }

  public delete(taskId: string, version: number | null): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}${TASKS}/${taskId}`, { headers: this.ifMatch(version) });
  }

  public deleteAll(taskIds: string[]): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}${TASKS}/archivals`, { task_ids: taskIds });
  }

  public createComment(taskId: string, payload: CommentPayload): Observable<TaskComment> {
    return this.http.post<TaskComment>(`${this.baseUrl}${TASKS}/${taskId}/comments`, payload);
  }

  public updateComment(commentId: string, payload: CommentPayload, version: number | null): Observable<TaskComment> {
    return this.http.put<TaskComment>(`${this.baseUrl}/task-comments/${commentId}`, payload, {
      headers: this.ifMatch(version),
    });
  }

  public getWorkLog(
    taskId: string,
    offset: number,
    limit: number,
    visibility: WorkLogVisibility,
  ): Observable<WorkLogPage> {
    const params = new HttpParams().set('offset', offset).set('limit', limit).set('visibility', visibility);
    return this.http.get<WorkLogPage>(`${this.baseUrl}${TASKS}/${taskId}/work-log-entries`, { params });
  }

  public logWork(taskId: string, payload: WorkLogPayload): Observable<WorkLogEntry> {
    return this.http.post<WorkLogEntry>(`${this.baseUrl}${TASKS}/${taskId}/work-log-entries`, payload);
  }

  public updateWorkLogEntry(
    entryId: string,
    payload: WorkLogPayload,
    version: number | null,
  ): Observable<WorkLogEntry> {
    return this.http.put<WorkLogEntry>(`${this.baseUrl}/work-log-entries/${entryId}`, payload, {
      headers: this.ifMatch(version),
    });
  }

  public deleteWorkLogEntry(entryId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/work-log-entries/${entryId}`);
  }

  public deleteComment(commentId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/task-comments/${commentId}`);
  }

  public changeStatus(taskId: string, statusId: string | null, version: number | null): Observable<Task> {
    return this.http.put<Task>(
      `${this.baseUrl}${TASKS}/${taskId}/status`,
      { status: referenceTo(statusId) },
      { headers: this.ifMatch(version) },
    );
  }

  public place(taskId: string, placement: TaskPlacement, version: number | null): Observable<Task> {
    return this.http.put<Task>(`${this.baseUrl}${TASKS}/${taskId}/placement`, placement, {
      headers: this.ifMatch(version),
    });
  }

  public changeAssignees(taskId: string, assigneeIds: string[], version: number | null): Observable<Task> {
    return this.http.put<Task>(
      `${this.baseUrl}${TASKS}/${taskId}/assignees`,
      { assignees: referencesTo(assigneeIds) },
      { headers: this.ifMatch(version) },
    );
  }

  public getAssignedToMe(offset: number, limit: number): Observable<ApiPaginatedResponse<AssignedTask>> {
    return this.http.get<ApiPaginatedResponse<AssignedTask>>(`${this.baseUrl}${TASKS}/assigned-to-me`, {
      params: { offset, limit },
    });
  }

  public link(taskId: string, targetTaskId: string, type: TaskLinkTypeEnum): Observable<unknown> {
    return this.http.post(`${this.baseUrl}${TASKS}/${taskId}/links`, { target: { id: targetTaskId }, type });
  }

  public unlink(linkId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/task-links/${linkId}`);
  }
}

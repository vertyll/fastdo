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
    return this.http.get<ApiPaginatedResponse<TaskListItem>>(`${this.baseUrl}${TASKS}/project/${projectId}`, {
      params: { ...searchParams },
    });
  }

  public getOne(taskId: string): Observable<TaskDetails> {
    return this.http.get<TaskDetails>(`${this.baseUrl}${TASKS}/${taskId}`);
  }

  public add(projectId: string, payload: CreateTaskPayload): Observable<Task> {
    return this.http.post<Task>(`${this.baseUrl}${TASKS}/project/${projectId}`, payload);
  }

  public update(taskId: string, payload: UpdateTaskPayload, version: number | null): Observable<Task> {
    return this.http.put<Task>(`${this.baseUrl}${TASKS}/${taskId}`, payload, {
      headers: this.ifMatch(version),
    });
  }

  public delete(taskId: string, version: number | null): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}${TASKS}/${taskId}`, { headers: this.ifMatch(version) });
  }

  public batchDelete(taskIds: string[]): Observable<number> {
    return this.http.post<number>(`${this.baseUrl}${TASKS}/batch-delete`, { taskIds });
  }

  public createComment(taskId: string, payload: CommentPayload): Observable<TaskComment> {
    return this.http.post<TaskComment>(`${this.baseUrl}${TASKS}/${taskId}/comments`, payload);
  }

  public updateComment(commentId: string, payload: CommentPayload, version: number | null): Observable<TaskComment> {
    return this.http.put<TaskComment>(`${this.baseUrl}${TASKS}/comments/${commentId}`, payload, {
      headers: this.ifMatch(version),
    });
  }

  public getWorkLog(
    taskId: string,
    page: number,
    size: number,
    visibility: WorkLogVisibility,
  ): Observable<WorkLogPage> {
    const params = new HttpParams().set('page', page).set('size', size).set('visibility', visibility);
    return this.http.get<WorkLogPage>(`${this.baseUrl}${TASKS}/${taskId}/worklog`, { params });
  }

  public logWork(taskId: string, payload: WorkLogPayload): Observable<WorkLogEntry> {
    return this.http.post<WorkLogEntry>(`${this.baseUrl}${TASKS}/${taskId}/worklog`, payload);
  }

  public updateWorkLogEntry(
    entryId: string,
    payload: WorkLogPayload,
    version: number | null,
  ): Observable<WorkLogEntry> {
    return this.http.put<WorkLogEntry>(`${this.baseUrl}${TASKS}/worklog/${entryId}`, payload, {
      headers: this.ifMatch(version),
    });
  }

  public deleteWorkLogEntry(entryId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}${TASKS}/worklog/${entryId}`);
  }

  public deleteComment(commentId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}${TASKS}/comments/${commentId}`);
  }

  public changeStatus(taskId: string, statusId: string | null, version: number | null): Observable<Task> {
    return this.http.patch<Task>(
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

  public getAssignedToMe(page: number, size: number): Observable<ApiPaginatedResponse<AssignedTask>> {
    return this.http.get<ApiPaginatedResponse<AssignedTask>>(`${this.baseUrl}${TASKS}/assigned-to-me`, {
      params: { page, size },
    });
  }

  public link(taskId: string, targetTaskId: string, type: TaskLinkTypeEnum): Observable<unknown> {
    return this.http.post(`${this.baseUrl}${TASKS}/${taskId}/links`, { target: { id: targetTaskId }, type });
  }

  public unlink(linkId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}${TASKS}/links/${linkId}`);
  }
}

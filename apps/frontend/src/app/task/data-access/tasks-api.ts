import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiCountedResponse, ApiPaginatedResponse, PageParams, WITH_TOTAL } from '../../shared/api-response';
import { HttpApi } from '../../shared/services/http-api';
import { MOST_AT_ONCE, WholeList, wholeList } from '../../shared/utils/whole-list';
import {
  AssignedTask,
  CreateTaskPayload,
  GetAllTasksSearchParams,
  Task,
  TaskDetails,
  TaskListItem,
  TaskPlacement,
  UpdateTaskPayload,
} from '../task';
import { CommentPayload, TaskComment } from '../task-comment';
import { TaskLinkTypeEnum } from '../task-link';
import { WorkLogEntry, WorkLogPage, WorkLogPayload, WorkLogVisibility } from '../work-log';
import { referencesTo, referenceTo } from '../../shared/utils/object-reference';

const TASKS = '/tasks';

@Injectable({
  providedIn: 'root',
})
export class TasksApi extends HttpApi {
  public getAllByProjectId(
    projectId: string,
    searchParams: GetAllTasksSearchParams,
  ): Observable<ApiCountedResponse<TaskListItem>> {
    return this.http.get<ApiCountedResponse<TaskListItem>>(`${this.baseUrl}/projects/${projectId}/tasks`, {
      headers: WITH_TOTAL,
      params: { ...searchParams },
    });
  }

  /** As many of the tasks as a page needs at once, up to the most it is told. */
  public getWhole(
    projectId: string,
    searchParams: Omit<GetAllTasksSearchParams, 'limit' | 'cursor'>,
    most: number,
  ): Observable<WholeList<TaskListItem>> {
    const first = this.http.get<ApiPaginatedResponse<TaskListItem>>(`${this.baseUrl}/projects/${projectId}/tasks`, {
      params: { ...searchParams, limit: MOST_AT_ONCE },
    });
    return wholeList(most, first, link => this.http.get<ApiPaginatedResponse<TaskListItem>>(link));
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

  public delete(taskId: string, version: number | null): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}${TASKS}/${taskId}`, { headers: this.ifMatch(version) });
  }

  public deleteAll(taskIds: string[]): Observable<unknown> {
    return this.http.post(`${this.baseUrl}${TASKS}/archivals`, { task_ids: taskIds });
  }

  public createComment(taskId: string, payload: CommentPayload): Observable<TaskComment> {
    return this.http.post<TaskComment>(`${this.baseUrl}${TASKS}/${taskId}/comments`, payload);
  }

  public updateComment(commentId: string, payload: CommentPayload, version: number | null): Observable<TaskComment> {
    return this.http.put<TaskComment>(`${this.baseUrl}/task-comments/${commentId}`, payload, {
      headers: this.ifMatch(version),
    });
  }

  public getWorkLog(taskId: string, page: PageParams, visibility: WorkLogVisibility): Observable<WorkLogPage> {
    const params = new HttpParams({ fromObject: { ...page, visibility } });
    return this.http.get<WorkLogPage>(`${this.baseUrl}${TASKS}/${taskId}/work-log-entries`, {
      headers: WITH_TOTAL,
      params,
    });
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

  public deleteWorkLogEntry(entryId: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/work-log-entries/${entryId}`);
  }

  public deleteComment(commentId: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/task-comments/${commentId}`);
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

  public getAssignedToMe(limit: number): Observable<ApiPaginatedResponse<AssignedTask>> {
    return this.http.get<ApiPaginatedResponse<AssignedTask>>(`${this.baseUrl}${TASKS}/assigned-to-me`, {
      params: { limit },
    });
  }

  public link(taskId: string, targetTaskId: string, type: TaskLinkTypeEnum): Observable<unknown> {
    return this.http.post(`${this.baseUrl}${TASKS}/${taskId}/links`, { target: { id: targetTaskId }, type });
  }

  public unlink(linkId: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/task-links/${linkId}`);
  }
}

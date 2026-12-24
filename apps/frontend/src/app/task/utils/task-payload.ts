import { Task, UpdateTaskPayload } from '../defs/task.defs';

/** All of a task as the API takes it back: a change of one value sends the others as they are. */
export function payloadOf(task: Task): UpdateTaskPayload {
  return {
    name: task.name,
    description: task.description,
    type: task.type,
    priority: task.priority,
    statusId: task.statusId,
    epicId: task.epicId,
    sprintId: task.sprintId,
    storyPoints: task.storyPoints,
    estimateMinutes: task.estimateMinutes,
    dueDate: task.dueDate,
    accessRoleId: task.accessRoleId,
    assigneeIds: task.assigneeIds,
    categoryIds: task.categoryIds,
    attachmentIds: task.attachmentIds,
  };
}
